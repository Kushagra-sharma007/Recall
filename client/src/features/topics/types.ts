import type { TOPIC_MODE } from '@/constants/topics';

export type TopicMode = (typeof TOPIC_MODE)[keyof typeof TOPIC_MODE];

export interface Subtopic {
  title: string;
  minutes: number;
}

export interface SizedDay {
  dayNumber: number;
  minutes: number;
  subtopics: Subtopic[];
}

export interface AnalyzeTopicRequest {
  input: string;
}

export interface TopicAnalysis {
  analysisId: string;
  inputType: 'TOPIC';
  suggestedMode: TopicMode;
  totalMinutes: number;
  minutesPerDay: number;
  suggestedDays: number;
  endDate: string;
  subtopics: Subtopic[];
  days: SizedDay[];
}

export interface CreateTopicRequest {
  analysisId: string;
  mode: TopicMode;
  targetDate?: string;
  minutesPerDay?: number;
}

export interface CreatedTopic {
  topicId: string;
}
