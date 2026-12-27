import { Check, Lock, type LucideIcon, Play } from 'lucide-react';
import type { ReactElement } from 'react';
import { generatePath, Link } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { PLAN_DAY_STATUS, TOPIC_MODE } from '@/constants/topics';
import { cn } from '@/lib/utils';

import type { PlanDayStatus, TopicDay, TopicDetail } from '../types';

interface StatusLook {
  name: string;
  Icon: LucideIcon;
  rowClass: string;
  accentClass: string;
}

const STATUS_LOOK: Record<PlanDayStatus, StatusLook> = {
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

export function TopicDaysCard({ topic }: { topic: TopicDetail }): ReactElement {
  const isPlan = topic.mode === TOPIC_MODE.PLAN;

  return (
    <section className="rounded-2xl border bg-card p-6 md:p-8">
      <h2 className="text-2xl font-semibold">{isPlan ? 'Plan' : 'What it covers'}</h2>
      <ol className="-mx-3 mt-4 grid grid-cols-1 gap-1">
        {topic.days.map((day) => (
          <DayRow
            key={day.dayNumber}
            topicId={topic.topicId}
            day={day}
            label={isPlan ? `Day ${day.dayNumber}` : 'Lesson'}
          />
        ))}
      </ol>
    </section>
  );
}

interface DayRowProps {
  topicId: string;
  day: TopicDay;
  label: string;
}

function DayRow({ topicId, day, label }: DayRowProps): ReactElement {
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
        <span className="grid gap-1">
          {day.subtopics.map((subtopic) => (
            <span key={subtopic.title}>{subtopic.title}</span>
          ))}
        </span>
      </div>
      {day.status === PLAN_DAY_STATUS.AVAILABLE ? (
        <OpenLessonLink topicId={topicId} dayNumber={day.dayNumber} />
      ) : (
        <span className="shrink-0 py-1.5 text-sm/6 text-muted-foreground">{day.minutes} min</span>
      )}
    </li>
  );
}

function OpenLessonLink({
  topicId,
  dayNumber,
}: Pick<DayRowProps, 'topicId'> & Pick<TopicDay, 'dayNumber'>): ReactElement {
  return (
    <Link
      to={generatePath(ROUTES.LESSON, { topicId, dayNumber: String(dayNumber) })}
      className={cn(
        buttonVariants({ size: 'lg' }),
        'basis-full rounded-full px-5 font-semibold sm:basis-auto',
      )}
    >
      Open lesson
    </Link>
  );
}
