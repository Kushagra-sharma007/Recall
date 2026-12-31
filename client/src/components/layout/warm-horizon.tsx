import type { ReactElement } from 'react';

export function WarmHorizon(): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 warm-horizon">
      <div className="absolute inset-0 stars-beside-page">
        <div className="absolute inset-0 stars-small" />
        <div className="absolute inset-0 stars-large" />
      </div>
    </div>
  );
}
