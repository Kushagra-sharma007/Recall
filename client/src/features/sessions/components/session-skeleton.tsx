import type { ReactElement } from 'react';

import { LoadingSkeleton, SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { LOADING_COUNT } from '@/constants/loading';

import { SessionHeader } from './session-header';

/** The way back works while the questions load, so the header is the real one. */
export function SessionSkeleton(): ReactElement {
  return (
    <>
      <SessionHeader reviews={[]} answers={{}} closeText="End session" progressText="" />
      <main className="mx-auto max-w-3xl px-6 pt-8 pb-16">
        <LoadingSkeleton label="Getting your questions…" className="grid grid-cols-1 gap-8">
          <div className="grid grid-cols-1 gap-5">
            <SkeletonBox className="h-9 w-56" />
            <SkeletonBox className="h-9 w-full" />
          </div>
          <div className="grid grid-cols-1 gap-3">
            <SkeletonRepeat count={LOADING_COUNT.MCQ_OPTIONS}>
              <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 md:px-5">
                <SkeletonBox className="size-8 shrink-0" />
                <SkeletonBox className="h-6 w-72" />
              </div>
            </SkeletonRepeat>
          </div>
        </LoadingSkeleton>
      </main>
    </>
  );
}
