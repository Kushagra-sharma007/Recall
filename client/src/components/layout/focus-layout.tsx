import type { ReactElement } from 'react';
import { Outlet } from 'react-router';

/** For the lesson and the review session: a faint light and no stars, so nothing distracts. */
export function FocusLayout(): ReactElement {
  return (
    <div className="relative isolate min-h-svh">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 warm-horizon opacity-60"
      />
      <Outlet />
    </div>
  );
}
