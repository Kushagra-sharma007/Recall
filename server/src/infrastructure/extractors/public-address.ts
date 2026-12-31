import { lookup, type LookupAddress, type LookupOptions } from 'node:dns';
import { BlockList, isIP, isIPv6 } from 'node:net';

import { PRIVATE_NETWORKS } from '../../common/constants/network';

type LookupCallback = (
  error: Error | null,
  address: string | LookupAddress[],
  family?: number,
) => void;

/** Also recognises an IPv4 address that is written as IPv6, for example ::ffff:7f00:1. */
const privateAddresses = new BlockList();
for (const [network, prefix, family] of PRIVATE_NETWORKS) {
  privateAddresses.addSubnet(network, prefix, family);
}

/** For a link with an address instead of a name, because Node connects to it without a lookup. */
export function isPrivateHost({ hostname }: URL): boolean {
  const host = hostname.replace(/^\[|\]$/g, '');
  return isIP(host) !== 0 && isPrivateAddress(host);
}

/**
 * Finds the addresses of a name and leaves out private ones. Node connects only to the addresses it
 * gets from here, so the name cannot lead somewhere else a moment later. A public website can have
 * a private address too, because some networks add their own (64:ff9b::).
 */
export function lookupPublicAddress(
  hostname: string,
  options: LookupOptions,
  callback: LookupCallback,
): void {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error !== null) {
      callback(error, '');
      return;
    }
    const publicAddresses = addresses.filter(({ address }) => !isPrivateAddress(address));
    const [first] = publicAddresses;
    if (first === undefined) {
      callback(new Error(`${hostname} leads to a private address`), '');
    } else if (options.all) {
      callback(null, publicAddresses);
    } else {
      callback(null, first.address, first.family);
    }
  });
}

function isPrivateAddress(address: string): boolean {
  return privateAddresses.check(address, isIPv6(address) ? 'ipv6' : 'ipv4');
}
