import type { ReactElement } from 'react';

import { QUESTION_TYPE } from '@/constants/questions';

import type { SessionReview } from '../types';
import { StarButton } from './star-button';
import { TopicDot } from './topic-dot';

const TYPE_TEXT = {
  [QUESTION_TYPE.MCQ]: 'MCQ',
  [QUESTION_TYPE.SHORT_ANSWER]: 'Short answer',
} as const;

export function QuestionHeading({ review }: { review: SessionReview }): ReactElement {
  return (
    <header className="grid grid-cols-1 gap-5">
      <div className="flex items-center gap-3 text-sm font-semibold">
        <TopicDot memoryPercent={review.topicMemoryPercent} />
        <span className="min-w-0 truncate">{review.topicTitle}</span>
        <span className="shrink-0 rounded-full border bg-secondary px-3 py-1 text-xs text-foreground/80">
          {TYPE_TEXT[review.type]}
        </span>
        <StarButton key={review.questionId} review={review} />
      </div>
      <h1 className="text-2xl font-semibold wrap-anywhere md:text-3xl">{review.text}</h1>
    </header>
  );
}
