import type { ReactElement } from 'react';

export function NightSky(): ReactElement {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 night-sky" aria-hidden="true">
      <div className="absolute inset-0 stars-small" />
      <div className="absolute inset-0 stars-large" />
      <div className="absolute inset-0 animate-twinkle stars-twinkle motion-reduce:animate-none" />
    </div>
  );
}
