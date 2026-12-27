import { now } from 'mongoose';

import { SEARCH_QUERY_MAX_LENGTH } from '../../common/constants/ai';
import {
  INPUT_TYPE,
  PLAN_DAY_STATUS,
  TOPIC_MODE,
  type TopicMode,
} from '../../common/constants/topics';
import { getLessonContent, type LessonContent } from './lesson-content';

function getContent(mode: TopicMode, subtopicTitles: string[]): LessonContent {
  const createdAt = now();
  return getLessonContent(
    {
      id: 'topic-1',
      userId: 'learner-1',
      title: 'Docker',
      inputType: INPUT_TYPE.TOPIC,
      mode,
      minutesPerDay: 20,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: 'day-1',
      topicId: 'topic-1',
      dayNumber: 1,
      subtopics: subtopicTitles.map((title) => ({ title, minutes: 10 })),
      estimatedMinutes: 20,
      status: PLAN_DAY_STATUS.AVAILABLE,
    },
  );
}

describe('getLessonContent', () => {
  it('uses the topic for a single lesson', () => {
    expect(getContent(TOPIC_MODE.SINGLE_LESSON, ['Images', 'Containers'])).toEqual({
      title: 'Docker',
      topic: 'Docker',
      subtopics: ['Images', 'Containers'],
      searchQuery: 'Docker',
    });
  });

  it('uses the subtopics of the day for a plan, and searches for them within the topic', () => {
    expect(getContent(TOPIC_MODE.PLAN, ['Images', 'Containers'])).toEqual({
      title: 'Images and Containers',
      topic: 'Docker',
      subtopics: ['Images', 'Containers'],
      searchQuery: 'Docker: Images, Containers',
    });
  });

  it('keeps the search short enough for the search provider', () => {
    const { searchQuery } = getContent(TOPIC_MODE.PLAN, ['a'.repeat(SEARCH_QUERY_MAX_LENGTH)]);

    expect(searchQuery).toHaveLength(SEARCH_QUERY_MAX_LENGTH);
  });
});
