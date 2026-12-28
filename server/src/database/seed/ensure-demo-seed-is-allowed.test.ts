import { ensureDemoSeedIsAllowed } from './ensure-demo-seed-is-allowed';

describe('ensureDemoSeedIsAllowed', () => {
  it('allows the seed when it is turned on', () => {
    expect(() => {
      ensureDemoSeedIsAllowed({ ALLOW_DEMO_SEED: true });
    }).not.toThrow();
  });

  it.each([
    ['it is not turned on', { ALLOW_DEMO_SEED: false }],
    ['it runs in production', { ALLOW_DEMO_SEED: true, NODE_ENV: 'production' }],
  ])('refuses the seed when %s', (_case, settings) => {
    expect(() => {
      ensureDemoSeedIsAllowed(settings);
    }).toThrow();
  });
});
