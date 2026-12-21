export interface LessonSource {
  title: string;
  url: string;
}

export interface LessonPreviewRequest {
  topic: string;
}

export interface LessonPreview {
  title: string;
  overview: string;
  keyPoints: string[];
  example: string;
  commonMistakes: string[];
  sources: LessonSource[];
}
