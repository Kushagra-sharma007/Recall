import type { GRADE, QUESTION_TYPE, REVISIT_OPTION } from '@/constants/questions';
import type { TopicMode } from '@/features/topics/types';

export type QuestionType = (typeof QUESTION_TYPE)[keyof typeof QUESTION_TYPE];
export type Grade = (typeof GRADE)[keyof typeof GRADE];
export type RevisitOption = (typeof REVISIT_OPTION)[keyof typeof REVISIT_OPTION];

export interface QuestionOption {
  optionId: string;
  text: string;
}

/** A question to answer today. */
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

export interface AnswerMcqRequest {
  questionId: string;
  optionId?: string;
  dontKnow: boolean;
}

export interface SubmittedAnswer {
  questionId: string;
  text: string;
  dontKnow: boolean;
}

export interface SubmitAnswersRequest {
  answers: SubmittedAnswer[];
}

export interface ReviewResult {
  questionId: string;
  grade: Grade;
  matchPercent: number;
  missingPoints: string[];
  /** True when the AI could not check the answer and only the words were compared. */
  isApproximate: boolean;
  explanation: string;
  /** Only for an MCQ. */
  correctOptionId?: string;
  /** Only for a short answer. */
  modelAnswer?: string;
  recommendedDate: string;
}

export interface SubmitAnswersResult {
  results: ReviewResult[];
}

export interface ChangeReviewDateRequest {
  questionId: string;
  option: RevisitOption;
  /** Only for a custom date. */
  date?: string;
}

export interface ChangedReviewDate {
  questionId: string;
  nextReviewDate: string;
}

/** What the learner answered to one question of the session. */
export interface ReviewAnswer {
  /** The chosen option or the written text. */
  text: string;
  dontKnow: boolean;
  /** Missing until the answer is checked. */
  result?: ReviewResult;
}

/** The answers by question id. */
export type ReviewAnswers = Readonly<Record<string, ReviewAnswer | undefined>>;
