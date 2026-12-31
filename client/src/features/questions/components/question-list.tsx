import type { ReactElement } from 'react';

import type { QuestionDetail } from '../types';
import { QuestionRow } from './question-row';

export function QuestionList({
  questions,
}: {
  questions: readonly QuestionDetail[];
}): ReactElement {
  return (
    <ul className="rounded-3xl border bg-card">
      {questions.map((question) => (
        <QuestionRow key={question.questionId} question={question} />
      ))}
    </ul>
  );
}
