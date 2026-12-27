import { Fragment, type ReactElement } from 'react';

import { TOPIC_MODE } from '@/constants/topics';

import type { TopicDetail } from '../types';
import { RevisionRow, TopicDayRow } from './topic-day-row';

export function TopicDaysCard({ topic }: { topic: TopicDetail }): ReactElement {
  const isPlan = topic.mode === TOPIC_MODE.PLAN;

  return (
    <section className="rounded-2xl border bg-card p-6 md:p-8">
      <h2 className="text-2xl font-semibold">{isPlan ? 'Plan' : 'What it covers'}</h2>
      <ol className="-mx-3 mt-4 grid grid-cols-1 gap-1">
        {topic.days.map((day) => (
          <Fragment key={day.dayNumber}>
            <TopicDayRow
              topicId={topic.topicId}
              day={day}
              label={isPlan ? `Day ${day.dayNumber}` : 'Lesson'}
            />
            {day.revisionDate && <RevisionRow subtopics={day.subtopics} />}
          </Fragment>
        ))}
      </ol>
    </section>
  );
}
