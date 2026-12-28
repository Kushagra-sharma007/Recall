import { Check, Lock, type LucideIcon, Play, RotateCcw } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { generatePath, Link } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { PLAN_DAY_STATUS } from '@/constants/topics';
import { useToday } from '@/features/settings/hooks/use-today';
import { formatUpcomingDay } from '@/lib/calendar-date';
import { cn } from '@/lib/utils';

import type { PlanDayStatus, TopicDay } from '../types';
import { StartEarlyButton } from './start-early-button';
import { SubtopicList } from './subtopic-list';

interface RowLook {
  name: string;
  Icon: LucideIcon;
  rowClass: string;
  accentClass: string;
}

const STATUS_LOOK: Record<PlanDayStatus, RowLook> = {
  COMPLETED: { name: 'Completed', Icon: Check, rowClass: '', accentClass: 'text-strong' },
  AVAILABLE: {
    name: 'Open',
    Icon: Play,
    rowClass: 'bg-primary-soft',
    accentClass: 'text-primary [&_svg]:fill-current',
  },
  LOCKED: {
    name: 'Locked',
    Icon: Lock,
    rowClass: 'text-muted-foreground',
    accentClass: 'text-muted-foreground',
  },
};

interface TopicDayRowProps {
  topicId: string;
  day: TopicDay;
  label: string;
}

export function TopicDayRow({ topicId, day, label }: TopicDayRowProps): ReactElement {
  const { name, Icon, rowClass, accentClass } = STATUS_LOOK[day.status];
  return (
    <li className={cn('flex flex-wrap gap-4 rounded-xl p-3 sm:flex-nowrap', rowClass)}>
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary',
          accentClass,
        )}
      >
        <Icon className="size-4" aria-hidden />
        <span className="sr-only">{name}</span>
      </span>
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-4 gap-y-1 py-1.5 sm:grid-cols-[4rem_1fr]">
        <span className={cn('text-sm/6 font-semibold', accentClass)}>{label}</span>
        <div className="grid gap-1">
          <SubtopicList titles={day.subtopics.map((subtopic) => subtopic.title)} />
          {day.revisionDate && <RevisionNote revisionDate={day.revisionDate} />}
        </div>
      </div>
      <DayAction topicId={topicId} day={day} />
    </li>
  );
}

/** The day after a low score is free for the questions that were missed. */
function RevisionNote({ revisionDate }: { revisionDate: string }): ReactElement {
  const today = useToday();
  return (
    <span className="flex items-center gap-2 text-sm text-plan">
      <RotateCcw className="size-3.5 shrink-0" aria-hidden />
      {revisionDate < today
        ? 'Low recall, so a revision day was added'
        : `Low recall, so ${formatUpcomingDay(revisionDate, today)} is for revision`}
    </span>
  );
}

function DayAction({ topicId, day }: Omit<TopicDayRowProps, 'label'>): ReactElement | null {
  const today = useToday();
  const lessonPath = generatePath(ROUTES.LESSON, { topicId, dayNumber: String(day.dayNumber) });

  if (day.status === PLAN_DAY_STATUS.AVAILABLE) {
    return (
      <Link
        to={lessonPath}
        className={cn(
          buttonVariants({ size: 'lg' }),
          'basis-full rounded-full px-5 font-semibold sm:basis-auto',
        )}
      >
        Open lesson
      </Link>
    );
  }
  if (day.recall) {
    return (
      <RowNote>
        <Link to={lessonPath} className="underline-offset-4 hover:text-foreground hover:underline">
          Recall {day.recall.covered} of {day.recall.total}
        </Link>
      </RowNote>
    );
  }
  if (!day.unlockDate) {
    return null;
  }
  return (
    <>
      <RowNote>Unlocks {formatUpcomingDay(day.unlockDate, today)}</RowNote>
      {day.canOpenEarly && <StartEarlyButton topicId={topicId} day={day} />}
    </>
  );
}

function RowNote({ children }: { children: ReactNode }): ReactElement {
  return (
    <span className="-mt-4 ml-13 basis-full text-sm/6 text-muted-foreground sm:mt-0 sm:ml-0 sm:shrink-0 sm:basis-auto sm:py-1.5">
      {children}
    </span>
  );
}
