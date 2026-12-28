import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

import { ExternalServiceError } from '../../common/errors/http-errors';
import { fetchPage } from './fetch-page';

const answerRequest = jest.fn();
let server: Server;

beforeAll((done) => {
  server = createServer((_request, response) => {
    answerRequest();
    response.end('secret');
  }).listen(0, '127.0.0.1', done);
});

afterAll((done) => {
  server.close(done);
});

describe('fetchPage with a link to our own network', () => {
  it.each([
    ['the address', '127.0.0.1'],
    ['the address written as IPv6', '[::ffff:127.0.0.1]'],
    ['a name that leads to it', 'localhost'],
  ])('never connects through %s', async (_case, host) => {
    const { port } = server.address() as AddressInfo;
    const url = new URL(`http://${host}:${String(port)}/`);

    await expect(fetchPage(url)).rejects.toBeInstanceOf(ExternalServiceError);

    expect(answerRequest).not.toHaveBeenCalled();
  });
});
