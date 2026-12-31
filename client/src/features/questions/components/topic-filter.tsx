import type { ReactElement } from 'react';

import { ChoiceChip } from '@/features/settings/components/choice-chip';

import type { QuestionDetail } from '../types';

interface TopicFilterProps {
  questions: readonly QuestionDetail[];
  /** Missing when the questions of all topics are shown. */
  selectedTopicId: string | undefined;
  onSelect: (topicId: string | undefined) => void;
}

export function TopicFilter({
  questions,
  selectedTopicId,
  onSelect,
}: TopicFilterProps): ReactElement {
  const topicTitles = new Map(questions.map(({ topicId, topicTitle }) => [topicId, topicTitle]));
  const choices = [
    { topicId: undefined, title: 'All topics', count: questions.length },
    ...Array.from(topicTitles, ([topicId, title]) => ({
      topicId,
      title,
      count: questions.filter((question) => question.topicId === topicId).length,
    })),
  ];

  return (
    <div role="group" aria-label="Topic" className="flex flex-wrap gap-2">
      {choices.map(({ topicId, title, count }) => (
        <ChoiceChip
          key={topicId ?? 'all'}
          className="flex max-w-full border"
          isSelected={topicId === selectedTopicId}
          onClick={() => {
            onSelect(topicId);
          }}
        >
          <span className="truncate">{title}</span>
          <span className="shrink-0 whitespace-pre"> · {count}</span>
        </ChoiceChip>
      ))}
    </div>
  );
}
