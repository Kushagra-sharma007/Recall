import type { Env } from '../../config/env';

type SeedSettings = Pick<Env, 'ALLOW_DEMO_SEED' | 'NODE_ENV'>;

/** Everyone can read the password of the demo account, so it must never be on a real website. */
export function ensureDemoSeedIsAllowed({ ALLOW_DEMO_SEED, NODE_ENV }: SeedSettings): void {
  if (NODE_ENV === 'production') {
    throw new Error('The demo data is never created in production');
  }
  if (!ALLOW_DEMO_SEED) {
    throw new Error('Set ALLOW_DEMO_SEED=true in .env, but only for a development database');
  }
}
