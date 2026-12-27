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
}
