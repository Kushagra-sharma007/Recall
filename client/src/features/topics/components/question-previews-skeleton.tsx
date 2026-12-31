import type { ReactElement } from 'react';

import { SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { LOADING_COUNT } from '@/constants/loading';

/** The rows of the Questions card on the page of a topic. */
export function QuestionPreviewsSkeleton(): ReactElement {
  return (
    <div className="grid grid-cols-1 divide-y">
      <SkeletonRepeat count={LOADING_COUNT.QUESTION_PREVIEWS}>
        <div className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
          <SkeletonBox className="m-2 size-5 shrink-0 rounded-full" />
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-1 pt-1">
            <SkeletonBox className="h-6 w-full" />
            <SkeletonBox className="h-5 w-48" />
          </div>
        </div>
      </SkeletonRepeat>
    </div>
  );
}
