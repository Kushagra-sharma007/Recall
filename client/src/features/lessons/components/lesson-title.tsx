import type { ReactElement } from 'react';

import { TopicTitle } from '@/components/common/topic-title';
import { TOPIC_MODE } from '@/constants/topics';
import { SubtopicList } from '@/features/topics/components/subtopic-list';
import type { TopicDetail } from '@/features/topics/types';

interface LessonTitleProps {
  lessonTitle: string;
  dayNumber: number;
  /** Missing until the topic is loaded. */
  topic: TopicDetail | undefined;
}

/** A day with several parts is named after the topic, because all its parts are too long. */
export function LessonTitle({ lessonTitle, dayNumber, topic }: LessonTitleProps): ReactElement {
  const parts = topic?.days.find((day) => day.dayNumber === dayNumber)?.subtopics ?? [];
  const hasParts = topic?.mode === TOPIC_MODE.PLAN && parts.length > 1;

  return (
    <>
      <TopicTitle>{hasParts ? `${topic.title}: Day ${dayNumber}` : lessonTitle}</TopicTitle>
      {hasParts && <SubtopicList titles={parts.map((part) => part.title)} />}
    </>
  );
}
