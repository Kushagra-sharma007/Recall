import { LINK_MAX_BYTES, LINK_MAX_REDIRECTS, LINK_TIMEOUT_MS } from '../../common/constants/links';
import { REDIRECT_STATUSES } from '../../common/constants/network';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { ensurePublicAddress } from './public-address';

const HTML_CONTENT_TYPE = /^(text\/html|application\/xhtml\+xml)/i;
const REQUEST_HEADERS = {
  'User-Agent': 'recall-learning-app/1.0 (https://github.com/Kushagra-sharma007/Recall)',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'en',
};

export interface WebPage {
  /** Where the page was found after every redirect. */
  readonly url: string;
  readonly contentType: string;
  readonly body: Buffer;
}

/** Downloads a public web page. Every redirect is checked too, so it cannot lead inside. */
export async function fetchPage(url: URL): Promise<WebPage> {
  const signal = AbortSignal.timeout(LINK_TIMEOUT_MS);
  let currentUrl = url;
  for (let redirects = 0; redirects <= LINK_MAX_REDIRECTS; redirects += 1) {
    await ensurePublicAddress(currentUrl);
    const response = await sendRequest(currentUrl, signal);
    const location = response.headers.get('location');
    if (!REDIRECT_STATUSES.includes(response.status) || location === null) {
      return readPage(currentUrl, response);
    }
    currentUrl = getRedirectUrl(location, currentUrl);
  }
  throw new ExternalServiceError('Link', 'too many redirects');
}

async function sendRequest(url: URL, signal: AbortSignal): Promise<Response> {
  try {
    return await fetch(url, { headers: REQUEST_HEADERS, redirect: 'manual', signal });
  } catch (error) {
    throw toLinkError(error);
  }
}

function getRedirectUrl(location: string, currentUrl: URL): URL {
  const nextUrl = URL.parse(location, currentUrl.href);
  if (nextUrl === null || !/^https?:$/.test(nextUrl.protocol)) {
    throw new ExternalServiceError('Link', 'the page leads to an address that is not a website');
  }
  return nextUrl;
}

async function readPage(url: URL, response: Response): Promise<WebPage> {
  if (!response.ok) {
    throw new ExternalServiceError('Link', `status ${String(response.status)}`);
  }
  const contentType = response.headers.get('content-type') ?? '';
  if (!HTML_CONTENT_TYPE.test(contentType)) {
    throw new ExternalServiceError('Link', 'it is not a web page');
  }
  return { url: url.href, contentType, body: await readBody(response) };
}

async function readBody(response: Response): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for await (const chunk of response.body ?? []) {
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
