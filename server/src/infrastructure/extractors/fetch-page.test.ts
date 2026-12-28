import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { LINK_MAX_BYTES } from '../../common/constants/links';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { fetchPage } from './fetch-page';

// The test website runs on this computer, which is blocked otherwise.
jest.mock('./public-address', () => ({ privateAddresses: undefined }));

const HTML = { 'content-type': 'text/html; charset=utf-8' };
const answerRequest: jest.MockedFunction<RequestListener> = jest.fn();
let server: Server;

beforeAll((done) => {
  server = createServer(answerRequest).listen(0, '127.0.0.1', done);
});

beforeEach(() => {
  answerRequest.mockReset();
});

afterAll((done) => {
  server.close(done);
});

function getTestUrl(path = '/'): URL {
  const { port } = server.address() as AddressInfo;
  return new URL(path, `http://127.0.0.1:${String(port)}`);
}

describe('fetchPage', () => {
  it('follows a redirect and gives the page with its last address', async () => {
    answerRequest.mockImplementation(({ url }, response) => {
      if (url === '/old') {
        response.writeHead(302, { location: '/new' }).end();
      } else {
        response.writeHead(200, HTML).end('<p>Hello</p>');
      }
    });

    const page = await fetchPage(getTestUrl('/old'));

    expect(page).toMatchObject({
      url: getTestUrl('/new').href,
      contentType: HTML['content-type'],
    });
    expect(page.body.toString()).toBe('<p>Hello</p>');
  });

  it.each([
    ['needs a login', { status: 403, headers: HTML, body: 'login' }],
    ['is a PDF', { status: 200, headers: { 'content-type': 'application/pdf' }, body: '%PDF' }],
    ['is too large', { status: 200, headers: HTML, body: 'a'.repeat(LINK_MAX_BYTES + 1) }],
    ['leads to a file', { status: 302, headers: { location: 'file:///etc/passwd' }, body: '' }],
    ['never stops redirecting', { status: 301, headers: { location: '/again' }, body: '' }],
  ])('refuses a page that %s', async (_case, { status, headers, body }) => {
    answerRequest.mockImplementation((_request, response) => {
      response.writeHead(status, headers).end(body);
    });

    await expect(fetchPage(getTestUrl())).rejects.toBeInstanceOf(ExternalServiceError);
  });

  it('refuses a page that stops in the middle', async () => {
    answerRequest.mockImplementation((_request, response) => {
      response.writeHead(200, { ...HTML, 'content-length': 100 });
      response.write('<p>Hel', () => {
        response.destroy();
      });
    });

    await expect(fetchPage(getTestUrl())).rejects.toBeInstanceOf(ExternalServiceError);
  });
});
