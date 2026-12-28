import { isIPv6 } from 'node:net';

import { parseLink } from '../../modules/topics/link';
import { privateAddresses } from './public-address';

/** Gives the address the way Node writes it after the link was read. */
function isBlocked(link: string): boolean {
  const address = (parseLink(link)?.hostname ?? '').replace(/^\[|\]$/g, '');
  return privateAddresses.check(address, isIPv6(address) ? 'ipv6' : 'ipv4');
}

describe('privateAddresses', () => {
  it.each([
    ['this computer', 'http://127.0.0.1/'],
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
