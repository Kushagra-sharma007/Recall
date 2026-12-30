import type { ReactElement } from 'react';

import { ScrollList } from '@/components/common/scroll-list';
import { PLAN_DAY_STATUS, TOPIC_MODE } from '@/constants/topics';

import { isOverviewDay } from '../overview-day';
import type { TopicDetail } from '../types';
import { TopicDayRow } from './topic-day-row';

export function TopicDaysCard({ topic }: { topic: TopicDetail }): ReactElement {
  const { topicId, days } = topic;
  const isPlan = topic.mode === TOPIC_MODE.PLAN;
  const nextDay = days.find((day) => day.status !== PLAN_DAY_STATUS.COMPLETED);

  return (
    <section className="rounded-2xl border bg-card p-6 md:p-8">
      <h2 className="text-2xl font-semibold">{isPlan ? 'Plan' : 'What it covers'}</h2>
      <ScrollList
        ref={scrollToNextDay}
        className="-mr-6 -ml-3 mt-4 grid max-h-125 grid-cols-1 gap-1 pr-3"
      >
        {days.map((day) => (
          <TopicDayRow
            key={day.dayNumber}
            topicId={topicId}
            day={day}
            label={isPlan ? `Day ${day.dayNumber}` : 'Lesson'}
            isNext={day === nextDay}
            isOverview={isPlan && isOverviewDay(day, days)}
          />
        ))}
      </ScrollList>
    </section>
  );
}

/** A long plan opens at the day to study next, with the day before it still visible. */
function scrollToNextDay(list: HTMLOListElement | null): void {
  const dayBefore = list?.querySelector('[aria-current]')?.previousElementSibling;
  if (list && dayBefore instanceof HTMLElement) {
    list.scrollTop = dayBefore.offsetTop;
  }
}
