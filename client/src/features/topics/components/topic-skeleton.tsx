import type { ReactElement } from 'react';

import { CardHeader } from '@/components/common/card-header';
import { LoadingSkeleton, SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { LOADING_COUNT } from '@/constants/loading';

import { QuestionPreviewsSkeleton } from './question-previews-skeleton';

export function TopicSkeleton(): ReactElement {
  return (
    <LoadingSkeleton label="Loading the topic…" className="grid grid-cols-1 gap-8">
      <div className="grid grid-cols-1 gap-3">
        <SkeletonBox className="h-7.5 w-28 rounded-full" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SkeletonBox className="h-12 w-96" />
          <SkeletonBox className="h-10 w-72 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 rounded-2xl border bg-card p-6 md:px-8">
        <SkeletonBox className="h-5 w-28" />
        <SkeletonBox className="h-9 w-56" />
        <SkeletonBox className="h-5 w-full" />
      </div>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <PlanDaysSkeleton />
        <section className="grid grid-cols-1 gap-4 rounded-2xl border bg-card p-6 md:p-8">
          <CardHeader title="Questions" />
          <QuestionPreviewsSkeleton />
        </section>
      </div>
    </LoadingSkeleton>
  );
}

function PlanDaysSkeleton(): ReactElement {
  return (
    <section className="rounded-2xl border bg-card p-6 md:p-8">
      <SkeletonBox className="h-8 w-24" />
      <div className="mt-4 grid grid-cols-1 gap-1">
        <SkeletonRepeat count={LOADING_COUNT.PLAN_DAYS}>
          <div className="flex items-center gap-4 py-3">
            <SkeletonBox className="size-9 shrink-0 rounded-full" />
            <SkeletonBox className="h-6 flex-1" />
          </div>
        </SkeletonRepeat>
      </div>
    </section>
  );
}
