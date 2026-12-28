import { BlockList } from 'node:net';

import { PRIVATE_NETWORKS } from '../../common/constants/network';

/** Also recognises an IPv4 address that is written as IPv6, for example ::ffff:7f00:1. */
export const privateAddresses = new BlockList();
for (const [network, prefix, family] of PRIVATE_NETWORKS) {
  privateAddresses.addSubnet(network, prefix, family);
}
