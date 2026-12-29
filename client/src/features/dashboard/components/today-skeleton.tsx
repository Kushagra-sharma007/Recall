import type { ReactElement } from 'react';

import { CardHeader } from '@/components/common/card-header';
import { LoadingSkeleton, SkeletonBox, SkeletonRepeat } from '@/components/common/loading-skeleton';
import { DAYS_PER_WEEK } from '@/constants/dashboard';
import { LOADING_COUNT } from '@/constants/loading';

export function TodaySkeleton(): ReactElement {
  return (
    <LoadingSkeleton label="Loading your day…" className="grid grid-cols-1 gap-6">
      <div className="grid grid-cols-1 gap-3">
        <SkeletonBox className="h-10 w-96" />
        <SkeletonBox className="h-6 w-72" />
      </div>
      <div className="mt-2 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <SessionCardSkeleton />
        <div className="grid grid-cols-1 gap-6 lg:grid-rows-[auto_1fr]">
          <StreakCardSkeleton />
          <StarredCardSkeleton />
        </div>
      </div>
      <DashboardTopicsSkeleton />
      <section className="grid grid-cols-1 gap-5 rounded-2xl border bg-card p-6">
        <CardHeader title="Activity" />
        <SkeletonBox className="h-40 w-full" />
      </section>
    </LoadingSkeleton>
  );
}

function SessionCardSkeleton(): ReactElement {
  return (
    <section className="grid grid-cols-1 content-start gap-7 rounded-2xl border bg-card p-6 md:p-8">
      <div className="grid grid-cols-1 gap-2">
        <p className="text-sm text-muted-foreground">Today&apos;s session</p>
        <SkeletonBox className="h-9 w-80" />
      </div>
      <div className="grid grid-cols-1 gap-3">
        <SkeletonBox className="h-2 w-full rounded-full" />
        <SkeletonBox className="h-5 w-56" />
      </div>
      <div className="grid grid-cols-1 gap-5 py-2.5">
        <SkeletonRepeat count={LOADING_COUNT.SESSION_PARTS}>
          <SkeletonBox className="h-6 w-full" />
        </SkeletonRepeat>
      </div>
      <SkeletonBox className="h-12 w-44 rounded-full" />
    </section>
  );
}

function StreakCardSkeleton(): ReactElement {
  return (
    <section className="grid grid-cols-1 gap-6 rounded-2xl border bg-card p-6">
      <div className="flex items-center gap-4">
        <SkeletonBox className="size-11 shrink-0 rounded-xl" />
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
          <SkeletonBox className="h-8 w-40" />
          <SkeletonBox className="h-5 w-52" />
        </div>
      </div>
      <div className="flex h-12 justify-between">
        <SkeletonRepeat count={DAYS_PER_WEEK}>
          <SkeletonBox className="size-6 rounded-full" />
        </SkeletonRepeat>
      </div>
    </section>
  );
}

function StarredCardSkeleton(): ReactElement {
  return (
    <section className="grid grid-cols-1 content-start gap-4 rounded-2xl border bg-card p-6">
      <CardHeader title="Starred questions" />
      <SkeletonRepeat count={LOADING_COUNT.STARRED_PREVIEWS}>
        <SkeletonBox className="h-6 w-full" />
      </SkeletonRepeat>
    </section>
  );
}

function DashboardTopicsSkeleton(): ReactElement {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <div className="p-6">
        <CardHeader title="Your topics" />
      </div>
      <div className="divide-y border-t">
        <SkeletonRepeat count={LOADING_COUNT.DASHBOARD_TOPICS}>
          <div className="grid grid-cols-1 gap-x-8 gap-y-4 px-6 py-5 md:grid-cols-[1.3fr_1.2fr_1fr] md:items-center">
            <div className="flex items-center gap-4">
              <SkeletonBox className="size-11 shrink-0 rounded-xl" />
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
                <SkeletonBox className="h-6 w-44" />
                <SkeletonBox className="h-5 w-28" />
              </div>
            </div>
            <SkeletonBox className="h-2 w-full rounded-full" />
            <SkeletonBox className="h-2 w-full rounded-full" />
          </div>
        </SkeletonRepeat>
      </div>
    </section>
  );
}
