import type { LESSON_STEP } from '@/constants/lessons';

export type LessonStep = (typeof LESSON_STEP)[keyof typeof LESSON_STEP];

export interface LessonSource {
  title: string;
  url: string;
}

export interface OpenLessonRequest {
  topicId: string;
  dayNumber: number;
}

export interface SubmitBrainDumpRequest {
  text: string;
  dontRemember: boolean;
}

export interface ChecklistItem {
  keyPoint: string;
  covered: boolean;
  /** When the question about this key point comes back. Missing when it has no question. */
  reviewDate?: string;
}

export interface BrainDumpResult {
  text: string;
  covered: number;
  total: number;
  scorePercent: number;
  /** True when the AI could not check the text and only the words were compared. */
  isApproximate: boolean;
  checklist: ChecklistItem[];
  questionsCreated: number;
}

export interface LessonDetail {
  lessonId: string;
  title: string;
  overview: string;
  keyPoints: string[];
  example: string;
  commonMistakes: string[];
  sources: LessonSource[];
  /** Missing until the learner has written what they remember. */
  brainDump?: BrainDumpResult;
}
