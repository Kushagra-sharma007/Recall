import type { ReactElement } from 'react';

export function WarmHorizon(): ReactElement {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-180 warm-horizon"
    >
      <div className="absolute inset-0 side-dots" />
    </div>
  );
}
