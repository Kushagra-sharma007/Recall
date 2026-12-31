import http, { type IncomingMessage } from 'node:http';
import https from 'node:https';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { LINK_MAX_BYTES, LINK_MAX_REDIRECTS, LINK_TIMEOUT_MS } from '../../common/constants/links';
import { REDIRECT_STATUSES } from '../../common/constants/network';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { isPrivateHost, lookupPublicAddress } from './public-address';

const HTML_CONTENT_TYPE = /^(text\/html|application\/xhtml\+xml)/i;
const REQUEST_HEADERS = {
  // Without a link in it, because some websites (W3Schools) refuse a name with a link.
  'User-Agent': 'recall-learning-app/1.0',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'en',
  'Accept-Encoding': 'identity',
};

export interface WebPage {
  /** Where the page was found after every redirect. */
  readonly url: string;
  readonly contentType: string;
  readonly body: Buffer;
}

/** Downloads a public web page. A link or a redirect to our own network is refused. */
export async function fetchPage(url: URL): Promise<WebPage> {
  const signal = AbortSignal.timeout(LINK_TIMEOUT_MS);
  let currentUrl = url;
  for (let redirects = 0; redirects <= LINK_MAX_REDIRECTS; redirects += 1) {
    refusePrivateHost(currentUrl);
    const response = await sendRequest(currentUrl, signal);
    try {
      const { location } = response.headers;
      if (!isRedirect(response) || location === undefined) {
        return await readPage(currentUrl, response);
      }
      currentUrl = getRedirectUrl(location, currentUrl);
    } finally {
      response.destroy();
    }
  }
  throw new ExternalServiceError('Link', 'too many redirects');
}

function refusePrivateHost(url: URL): void {
  if (isPrivateHost(url)) {
    throw new ExternalServiceError('Link', 'the address is private');
  }
}

/**
 * The learner chooses the address, so private ones are refused. Do not use the blockList option of
 * Node for this: https.request ignores it.
 */
function sendRequest(url: URL, signal: AbortSignal): Promise<IncomingMessage> {
  const { request } = url.protocol === 'https:' ? https : http;
  const options = {
    headers: REQUEST_HEADERS,
    lookup: lookupPublicAddress,
    // A new connection every time, so one that was opened without the check is never reused.
    agent: false,
    signal,
  };
  return new Promise((resolve, reject) => {
    request(url, options)
      .on('response', resolve)
      .on('error', (error) => {
        reject(toLinkError(error));
      })
      .end();
  });
}

function isRedirect({ statusCode = 0 }: IncomingMessage): boolean {
  return REDIRECT_STATUSES.includes(statusCode);
}

function getRedirectUrl(location: string, currentUrl: URL): URL {
  const nextUrl = URL.parse(location, currentUrl.href);
  if (nextUrl === null || !/^https?:$/.test(nextUrl.protocol)) {
    throw new ExternalServiceError('Link', 'the page leads to an address that is not a website');
  }
  return nextUrl;
}

async function readPage(url: URL, response: IncomingMessage): Promise<WebPage> {
  if (response.statusCode !== HTTP_STATUS.OK) {
    throw new ExternalServiceError('Link', `status ${String(response.statusCode)}`);
  }
  const contentType = response.headers['content-type'] ?? '';
  if (!HTML_CONTENT_TYPE.test(contentType)) {
    throw new ExternalServiceError('Link', 'it is not a web page');
  }
  return { url: url.href, contentType, body: await readBody(response) };
}

async function readBody(response: AsyncIterable<Buffer>): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  try {
    for await (const chunk of response) {
      size += chunk.length;
      if (size > LINK_MAX_BYTES) {
        throw new ExternalServiceError('Link', 'the page is too large');
      }
      chunks.push(chunk);
    }
  } catch (error) {
    throw toLinkError(error);
  }
  return Buffer.concat(chunks);
}

function toLinkError(error: unknown): ExternalServiceError {
  if (error instanceof ExternalServiceError) {
    return error;
  }
  return new ExternalServiceError('Link', error instanceof Error ? error.message : 'network error');
}
