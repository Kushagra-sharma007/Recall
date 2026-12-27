import type { BrainDumpResult } from '../brain-dumps/brain-dump.types';

export interface LessonSource {
  title: string;
  url: string;
}

export interface OpenLessonRequest {
  topicId: string;
  dayNumber: number;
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
