import type { QuestionType } from '../../common/constants/questions';
import type { TopicMode } from '../../common/constants/topics';
import type { QuestionOption } from '../questions/question.types';

/** A question to answer today, without its solution. */
export interface SessionReview {
  questionId: string;
  type: QuestionType;
  text: string;
  /** Only an MCQ has options. */
  options?: QuestionOption[];
  topicId: string;
  topicTitle: string;
  topicMemoryPercent: number;
  isStarred: boolean;
}

export interface SessionLesson {
  topicId: string;
  topicTitle: string;
  mode: TopicMode;
  dayNumber: number;
  subtopicTitles: string[];
}

export interface TodaySession {
  dailyMinutes: number;
  estimatedMinutes: number;
  reviews: SessionReview[];
  /** Missing when no lesson is open, or when the reviews leave no time for it. */
  newLesson?: SessionLesson;
  /** Due questions that did not fit in this session. */
  remainingDue: number;
}
