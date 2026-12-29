import type { ReactElement } from 'react';

import { LoadingSkeleton, SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { LOADING_COUNT } from '@/constants/loading';

export function SettingsSkeleton(): ReactElement {
  return (
    <LoadingSkeleton label="Loading your settings…" className="mt-8 grid gap-5">
      <SkeletonRepeat count={LOADING_COUNT.SETTINGS}>
        <div className="grid grid-cols-1 gap-5 rounded-2xl border bg-card/80 p-6 md:grid-cols-[2fr_3fr] md:gap-8 md:p-8">
          <div className="grid grid-cols-1 gap-1">
            <SkeletonBox className="h-7 w-40" />
            <SkeletonBox className="h-10 w-full" />
          </div>
          <SkeletonBox className="h-9 w-72 rounded-full" />
        </div>
      </SkeletonRepeat>
    </LoadingSkeleton>
  );
}
