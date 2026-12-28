import { lookup } from 'node:dns/promises';
import { BlockList } from 'node:net';

import { PRIVATE_NETWORKS } from '../../common/constants/network';
import { ExternalServiceError } from '../../common/errors/http-errors';

const IPV4_IN_IPV6_PREFIX = '::ffff:';

const privateAddresses = new BlockList();
for (const [network, prefix, family] of PRIVATE_NETWORKS) {
  privateAddresses.addSubnet(network, prefix, family);
}

/** Refuses links to our own server or network, because the learner chooses the address. */
export async function ensurePublicAddress({ hostname }: URL): Promise<void> {
  const addresses = await findAddresses(hostname.replace(/^\[|\]$/g, ''));
  if (addresses.some(isPrivateAddress)) {
    throw new ExternalServiceError('Link', 'the address is not public');
  }
}

async function findAddresses(hostname: string): Promise<string[]> {
  try {
    const results = await lookup(hostname, { all: true });
    return results.map(({ address }) => address);
  } catch {
    throw new ExternalServiceError('Link', 'the website was not found');
  }
}

function isPrivateAddress(address: string): boolean {
  const plainAddress = address.toLowerCase().replace(IPV4_IN_IPV6_PREFIX, '');
  return privateAddresses.check(plainAddress, plainAddress.includes(':') ? 'ipv6' : 'ipv4');
}
