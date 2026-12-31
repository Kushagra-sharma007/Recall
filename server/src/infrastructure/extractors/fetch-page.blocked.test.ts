import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { ExternalServiceError } from '../../common/errors/http-errors';
import { parseLink } from '../../modules/topics/link';
import { fetchPage } from './fetch-page';
import type * as PublicAddress from './public-address';
import { isPrivateHost } from './public-address';

jest.mock('./public-address', () => {
  const actual = jest.requireActual<typeof PublicAddress>('./public-address');
  return { ...actual, isPrivateHost: jest.fn(actual.isPrivateHost) };
});

const countConnection = jest.fn();
let redirectTarget = '';
let server: Server;

beforeAll((done) => {
  server = createServer((_request, response) => {
    response.writeHead(302, { location: redirectTarget }).end();
  }).listen(0, '127.0.0.1', done);
  // Counts connections and not requests, because an https link fails before it sends a request.
  server.on('connection', () => {
    countConnection();
  });
});

afterAll((done) => {
  server.close(done);
});

function getLink(origin: string): string {
  const { port } = server.address() as AddressInfo;
  return `${origin}:${String(port)}/`;
}

async function openLink(link: string): Promise<void> {
  const url = parseLink(link);
  if (url === undefined) {
    throw new Error(`${link} is not a link`);
  }
  await fetchPage(url);
}

describe('fetchPage with a link to our own network', () => {
  it.each([
    'http://127.0.0.1',
    'http://[::ffff:127.0.0.1]',
    'http://localhost',
    'https://127.0.0.1',
    'https://[::ffff:127.0.0.1]',
    'https://localhost',
  ])('never connects to %s', async (origin) => {
    await expect(openLink(getLink(origin))).rejects.toBeInstanceOf(ExternalServiceError);

    expect(countConnection).not.toHaveBeenCalled();
  });

  it.each(['http://127.0.0.1', 'https://127.0.0.1', 'https://localhost'])(
    'does not follow a redirect to %s',
    async (origin) => {
      redirectTarget = getLink(origin);
      // Only the first page counts as public, because the test website runs on this computer.
      jest.mocked(isPrivateHost).mockReturnValueOnce(false);

      await expect(openLink(getLink('http://127.0.0.1'))).rejects.toBeInstanceOf(
        ExternalServiceError,
      );

      expect(countConnection).toHaveBeenCalledTimes(1);
    },
  );
});
