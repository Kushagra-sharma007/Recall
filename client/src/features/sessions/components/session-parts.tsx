import type { ReactElement, ReactNode } from 'react';

import { LESSON_MINUTES } from '@/constants/lessons';
import { TOPIC_MODE } from '@/constants/topics';

import { countText } from '../session-text';
import type { SessionLesson, SessionReview, TodaySession } from '../types';
import { TopicDot } from './topic-dot';

/** The topics of today's reviews, and the lesson after them. */
export function SessionParts({ session }: { session: TodaySession }): ReactElement {
  const { reviews, newLesson } = session;
  return (
    <ul>
      {getFirstReviewPerTopic(reviews).map(({ topicId, topicTitle, topicMemoryPercent }) => (
        <SessionPart
          key={topicId}
          dot={<TopicDot memoryPercent={topicMemoryPercent} />}
          name={topicTitle}
          size={countText(
            reviews.filter((review) => review.topicId === topicId).length,
            'question',
          )}
        />
      ))}
      {newLesson && (
        <SessionPart
          dot={<span className="size-2.5 shrink-0 rounded-full bg-foreground" />}
          name={getLessonText(newLesson)}
          size={`${LESSON_MINUTES} min`}
        />
      )}
    </ul>
  );
}

function getFirstReviewPerTopic(reviews: readonly SessionReview[]): SessionReview[] {
  return reviews.filter(
    (review, index) => reviews.findIndex(({ topicId }) => topicId === review.topicId) === index,
  );
}

/** For example "Day 5 lesson, Prompt engineering basics". */
function getLessonText({ mode, dayNumber, topicTitle, subtopicTitles }: SessionLesson): string {
  return mode === TOPIC_MODE.PLAN
    ? `Day ${dayNumber} lesson, ${subtopicTitles.join(', ')}`
    : `Lesson, ${topicTitle}`;
}

interface SessionPartProps {
  dot: ReactNode;
  name: string;
  size: string;
}

function SessionPart({ dot, name, size }: SessionPartProps): ReactElement {
  return (
    <li className="relative flex items-center gap-4 py-2.5 after:absolute after:top-[calc(50%+0.625rem)] after:left-1.25 after:h-[calc(100%-1.25rem)] after:w-px after:bg-border last:after:hidden">
      {dot}
      <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
      <span className="shrink-0 text-sm text-muted-foreground">{size}</span>
    </li>
  );
}
