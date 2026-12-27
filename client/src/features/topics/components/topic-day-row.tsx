import { Check, Lock, type LucideIcon, Play, RotateCcw } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { generatePath, Link } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { PLAN_DAY_STATUS } from '@/constants/topics';
import { formatUpcomingDay } from '@/lib/calendar-date';
import { cn } from '@/lib/utils';

import type { PlanDayStatus, TopicDay } from '../types';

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
    rowClass: 'opacity-50',
    accentClass: 'text-muted-foreground',
  },
};

const REVISION_LOOK: RowLook = {
  name: 'Revision day',
  Icon: RotateCcw,
  rowClass: '',
  accentClass: 'text-plan',
};

interface TopicDayRowProps {
  topicId: string;
  day: TopicDay;
  label: string;
}

export function TopicDayRow({ topicId, day, label }: TopicDayRowProps): ReactElement {
  return (
    <Row look={STATUS_LOOK[day.status]} label={label} subtopics={day.subtopics}>
      <DayAction topicId={topicId} day={day} />
    </Row>
  );
}

/** The extra day after a low score. It has no lesson of its own. */
export function RevisionRow({ subtopics }: Pick<TopicDay, 'subtopics'>): ReactElement {
  return (
    <Row look={REVISION_LOOK} label="Revision" subtopics={subtopics}>
      <RowNote>Added after a low recall</RowNote>
    </Row>
  );
}

interface RowProps extends Pick<TopicDay, 'subtopics'> {
  look: RowLook;
  label: string;
  children: ReactNode;
}

function Row({ look, label, subtopics, children }: RowProps): ReactElement {
  const { name, Icon, rowClass, accentClass } = look;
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
        <span className="grid gap-1">
          {subtopics.map((subtopic) => (
            <span key={subtopic.title}>{subtopic.title}</span>
          ))}
        </span>
      </div>
      {children}
    </li>
  );
}

function DayAction({ topicId, day }: Omit<TopicDayRowProps, 'label'>): ReactElement {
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
  return (
    <RowNote>
      {day.unlockDate ? `Unlocks ${formatUpcomingDay(day.unlockDate)}` : `${day.minutes} min`}
    </RowNote>
  );
}

function RowNote({ children }: { children: ReactNode }): ReactElement {
  return (
    <span className="-mt-4 ml-13 basis-full text-sm/6 text-muted-foreground sm:mt-0 sm:ml-0 sm:shrink-0 sm:basis-auto sm:py-1.5">
      {children}
    </span>
  );
}
