import { SEARCH_QUERY_MAX_LENGTH } from '../../common/constants/ai';
import { TOPIC_MODE } from '../../common/constants/topics';
import type { PlanDay } from '../topics/plan-day.repository';
import type { Topic } from '../topics/topic.repository';

/** What the lesson of one plan day is about. */
export interface LessonContent {
  readonly title: string;
  readonly topic: string;
  readonly subtopics: readonly string[];
  readonly searchQuery: string;
}

/** The rest of the plan, so that a lesson does not repeat the other days. */
export interface OtherDays {
  readonly learnedKeyPoints: readonly string[];
  readonly laterSubtopics: readonly string[];
}

export function getLessonContent(topic: Topic, day: PlanDay): LessonContent {
  const subtopics = day.subtopics.map((subtopic) => subtopic.title);
  if (topic.mode === TOPIC_MODE.SINGLE_LESSON) {
    return { title: topic.title, topic: topic.title, subtopics, searchQuery: topic.title };
  }
  return {
    title: new Intl.ListFormat('en').format(subtopics),
    topic: topic.title,
    subtopics,
    searchQuery: `${topic.title}: ${subtopics.join(', ')}`.slice(0, SEARCH_QUERY_MAX_LENGTH),
  };
}
