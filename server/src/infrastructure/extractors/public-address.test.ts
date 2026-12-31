import type { LookupAddress } from 'node:dns';

import { parseLink } from '../../modules/topics/link';
import { isPrivateHost, lookupPublicAddress } from './public-address';

type FoundAddresses = (error: Error | null, addresses: LookupAddress[]) => void;

let mockAddresses: LookupAddress[] = [];
jest.mock('node:dns', () => ({
  lookup: (_name: string, _options: unknown, callback: FoundAddresses) => {
    callback(null, mockAddresses);
  },
}));

function isBlocked(link: string): boolean {
  const url = parseLink(link);
  if (url === undefined) {
    throw new Error(`${link} is not a link`);
  }
  return isPrivateHost(url);
}

describe('isPrivateHost', () => {
  it.each([
    ['this computer', 'http://127.0.0.1/'],
    ['this computer over https', 'https://127.0.0.1/'],
    ['this computer as one number', 'http://2130706433/'],
    ['a private network', 'http://192.168.1.10/'],
    ['this computer over IPv6', 'http://[::1]/'],
    ['this computer written as IPv6', 'http://[::ffff:127.0.0.1]/'],
    ['the cloud metadata address written as IPv6', 'http://[::ffff:169.254.169.254]/'],
  ])('blocks %s', (_case, link) => {
    expect(isBlocked(link)).toBe(true);
  });

  it.each([
    ['IPv4', 'http://93.184.216.34/'],
    ['IPv4 written as IPv6', 'http://[::ffff:93.184.216.34]/'],
    ['IPv6', 'http://[2606:4700::1111]/'],
  ])('allows a public address: %s', (_case, link) => {
    expect(isBlocked(link)).toBe(false);
  });
});

describe('lookupPublicAddress', () => {
  const publicAddress = { address: '93.184.216.34', family: 4 };
  const privateAddress = { address: '64:ff9b::5db8:d822', family: 6 };

  it('leaves out the private address of a public website', () => {
    mockAddresses = [privateAddress, publicAddress];
    const callback = jest.fn();

    lookupPublicAddress('example.com', { all: true }, callback);

    expect(callback).toHaveBeenCalledWith(null, [publicAddress]);
  });

  it('gives one public address when only one is asked for', () => {
    mockAddresses = [privateAddress, publicAddress];
    const callback = jest.fn();

    lookupPublicAddress('example.com', {}, callback);

    expect(callback).toHaveBeenCalledWith(null, publicAddress.address, publicAddress.family);
  });

  it('refuses a name that has only private addresses', () => {
    mockAddresses = [privateAddress];
    const callback = jest.fn();

    lookupPublicAddress('example.com', { all: true }, callback);

    expect(callback).toHaveBeenCalledWith(expect.any(Error), '');
  });
});
