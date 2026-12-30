import type { ReactElement } from 'react';

import { LoadError } from '@/components/common/load-error';
import { TodaySessionCard } from '@/features/sessions/components/today-session-card';
import { useTodaySession } from '@/features/sessions/hooks/use-today-session';
import type { TodaySession } from '@/features/sessions/types';
import { FirstTopicCard } from '@/features/topics/components/first-topic-card';
import { usePageTitle } from '@/lib/use-page-title';

import { ActivityCard } from '../components/activity-card';
import { DashboardHeader } from '../components/dashboard-header';
import { DashboardTopics } from '../components/dashboard-topics';
import { StarredCard } from '../components/starred-card';
import { StreakCard } from '../components/streak-card';
import { TodaySkeleton } from '../components/today-skeleton';
import { useDashboard } from '../hooks/use-dashboard';
import type { Dashboard } from '../types';

export function TodayPage(): ReactElement {
  usePageTitle('Today');
  const sessionQuery = useTodaySession();
  const dashboardQuery = useDashboard();

  function loadAgain(): void {
    void sessionQuery.refetch();
    void dashboardQuery.refetch();
  }

  if (sessionQuery.isFetching || sessionQuery.isPending || dashboardQuery.isPending) {
    return <TodaySkeleton />;
  }
  if (sessionQuery.isError) {
    return <LoadError message={sessionQuery.error.message} onRetry={loadAgain} />;
  }
  if (dashboardQuery.isError) {
    return <LoadError message={dashboardQuery.error.message} onRetry={loadAgain} />;
  }
  return <TodayContent session={sessionQuery.data} dashboard={dashboardQuery.data} />;
}

interface TodayContentProps {
  session: TodaySession;
  dashboard: Dashboard;
}

function TodayContent({ session, dashboard }: TodayContentProps): ReactElement {
  const { name, today, streak, activity, topics, starredCount, starredQuestions } = dashboard;

  return (
    <div className="grid grid-cols-1 gap-6">
      <DashboardHeader name={name} today={today} topics={topics} />
      <div className="mt-2 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        {topics.length === 0 ? <FirstTopicCard /> : <TodaySessionCard session={session} />}
        <div className="grid grid-cols-1 gap-6 lg:grid-rows-[auto_1fr]">
          <StreakCard streak={streak} activity={activity} today={today} />
          <StarredCard starredCount={starredCount} starredQuestions={starredQuestions} />
        </div>
      </div>
      <DashboardTopics topics={topics} />
      <ActivityCard activity={activity} today={today} />
    </div>
  );
}
