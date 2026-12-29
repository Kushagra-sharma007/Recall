import type { ReactElement } from 'react';

import { LoadingSkeleton, SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { LOADING_COUNT } from '@/constants/loading';

export function TopicsSkeleton(): ReactElement {
  return (
    <LoadingSkeleton label="Loading your topics…" className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <SkeletonRepeat count={LOADING_COUNT.TOPICS}>
        <div className="grid grid-cols-1 gap-4 rounded-2xl border bg-card p-6">
          <SkeletonBox className="h-7.5 w-28 rounded-full" />
          <SkeletonBox className="h-7 w-64" />
          <div className="grid grid-cols-1 gap-2">
            <SkeletonBox className="h-5 w-32" />
            <SkeletonBox className="h-5 w-full" />
          </div>
        </div>
      </SkeletonRepeat>
    </LoadingSkeleton>
  );
}
