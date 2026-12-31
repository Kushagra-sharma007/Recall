import { ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { generatePath, Link } from 'react-router';

import { MemoryBar } from '@/components/common/memory-bar';
import { ROUTES } from '@/constants/routes';
import { TOPIC_MODE } from '@/constants/topics';
import { countText } from '@/features/sessions/session-text';
import { BehindScheduleNote } from '@/features/topics/components/behind-schedule-note';
import { ProgressBar } from '@/features/topics/components/progress-bar';
import { getProgressText } from '@/features/topics/progress-text';
import { formatDayAndMonth } from '@/lib/calendar-date';
import { getFirstCharacter } from '@/lib/first-character';
import { getMemoryLevel, MEMORY_LEVEL_LOOK } from '@/lib/memory-level';
import { cn } from '@/lib/utils';

import type { DashboardTopic } from '../types';

export function DashboardTopicRow({ topic }: { topic: DashboardTopic }): ReactElement {
  const { topicId, targetDate, memoryPercent } = topic;

  return (
    <Link
      to={generatePath(ROUTES.TOPIC, { topicId })}
      className="grid grid-cols-1 gap-x-8 gap-y-4 px-6 py-5 text-sm transition-colors hover:bg-muted/40 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1fr)_8.5rem_1rem] md:items-center"
    >
      <TopicName topic={topic} />
      {memoryPercent === undefined ? (
        <p className="text-muted-foreground">No questions yet</p>
      ) : (
        <MemoryBar percent={memoryPercent} />
      )}
      <TopicProgress topic={topic} />
      {targetDate ? (
        <p className="w-fit rounded-full bg-primary-soft px-3 py-1 font-medium text-primary">
          Need by {formatDayAndMonth(targetDate)}
        </p>
      ) : (
        <p className="text-muted-foreground">No target date</p>
      )}
      <ChevronRight className="size-4 text-muted-foreground max-md:hidden" aria-hidden />
      <div className="empty:hidden md:col-span-full">
        <BehindScheduleNote topic={topic} />
      </div>
    </Link>
  );
}

function TopicName({
  topic: { title, dueCount, memoryPercent },
}: {
  topic: DashboardTopic;
}): ReactElement {
  const color =
    memoryPercent === undefined
      ? 'text-muted-foreground'
      : MEMORY_LEVEL_LOOK[getMemoryLevel(memoryPercent)].color;

  return (
    <div className="flex items-center gap-4">
      <span
        aria-hidden
        className={cn(
          'grid size-11 shrink-0 place-items-center rounded-xl bg-secondary font-heading text-lg font-semibold uppercase',
          color,
        )}
      >
        {getFirstCharacter(title)}
      </span>
      <div className="grid min-w-0 gap-1">
        <h3 className="line-clamp-2 text-base font-semibold wrap-anywhere">{title}</h3>
        <p className="text-muted-foreground">
          {dueCount > 0 ? `${countText(dueCount, 'question')} due today` : 'Nothing due today'}
        </p>
      </div>
    </div>
  );
}

function TopicProgress({ topic }: { topic: DashboardTopic }): ReactElement {
  if (topic.mode === TOPIC_MODE.SINGLE_LESSON) {
    return <p className="text-muted-foreground">Single lesson</p>;
  }
  return (
    <div className="grid gap-2">
      <p className="font-semibold">{getProgressText(topic)}</p>
      <ProgressBar completedDays={topic.completedDays} totalDays={topic.totalDays} />
    </div>
  );
}
