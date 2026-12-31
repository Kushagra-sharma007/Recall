import { generatePath } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { TOPIC_MODE } from '@/constants/topics';

import type { SessionLesson, TodaySession } from './types';

/** For example "6 reviews, then Day 5 of Generative AI". */
export function getSessionTitle({ reviews, newLesson }: TodaySession): string {
  if (newLesson === undefined) {
    return countText(reviews.length, 'review');
  }
  const lessonName = getLessonName(newLesson);
  return reviews.length === 0
    ? lessonName
    : `${countText(reviews.length, 'review')}, then ${lessonName}`;
}

/** "Day 5 of Generative AI", or only the topic when it is a single lesson. */
export function getLessonName({ mode, dayNumber, topicTitle }: SessionLesson): string {
  return mode === TOPIC_MODE.PLAN ? `Day ${dayNumber} of ${topicTitle}` : topicTitle;
}

export function getLessonPath({ topicId, dayNumber }: SessionLesson): string {
  return generatePath(ROUTES.LESSON, { topicId, dayNumber: String(dayNumber) });
}

/** For example "1 question" or "3 questions". */
export function countText(count: number, noun: string): string {
  return count === 1 ? `1 ${noun}` : `${count} ${noun}s`;
}
