import type { ReactElement } from 'react';

import { SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { LOADING_COUNT } from '@/constants/loading';

/** The shape of QuestionList, for the Starred page and the page with all questions of a topic. */
export function QuestionListSkeleton(): ReactElement {
  return (
    <div className="divide-y rounded-3xl border bg-card">
      <SkeletonRepeat count={LOADING_COUNT.QUESTIONS}>
        <div className="flex items-center gap-4 px-5 py-5 md:px-8">
          <SkeletonBox className="m-2 size-5 shrink-0 rounded-full" />
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-2">
            <SkeletonBox className="h-6 w-md" />
            <SkeletonBox className="h-5 w-56" />
          </div>
          <SkeletonBox className="h-6 w-24 max-md:hidden" />
        </div>
      </SkeletonRepeat>
    </div>
  );
}
