import type { ReactElement, ReactNode } from 'react';

import { MemoryBar } from '@/components/common/memory-bar';
import { TOPIC_MODE } from '@/constants/topics';
import type { QuestionDetail } from '@/features/questions/types';
import { getMemoryLevel, MEMORY_LEVEL_LOOK } from '@/lib/memory-level';

import { getProgressText } from '../progress-text';
import type { TopicDetail } from '../types';
import { ProgressBar } from './progress-bar';

interface TopicFactsProps {
  topic: TopicDetail;
  questions: readonly QuestionDetail[];
}

/** The cards with the numbers of a topic. Memory and questions exist after the first lesson. */
export function TopicFacts({ topic, questions }: TopicFactsProps): ReactElement {
  const [firstQuestion] = questions;

  return (
    <div className="grid gap-6 empty:hidden md:auto-cols-fr md:grid-flow-col">
      {firstQuestion && <MemoryCard percent={firstQuestion.topicMemoryPercent} />}
      {topic.mode === TOPIC_MODE.PLAN && (
        <FactCard title="Plan progress" value={getProgressText(topic)}>
          <ProgressBar completedDays={topic.completedDays} totalDays={topic.totalDays} />
        </FactCard>
      )}
      {firstQuestion && (
        <FactCard title="Questions" value={questions.length}>
          <p className="text-sm text-muted-foreground">{getQuestionCounts(questions)}</p>
        </FactCard>
      )}
    </div>
  );
}

function MemoryCard({ percent }: { percent: number }): ReactElement {
  return (
    <FactCard title="Memory" value={`${percent}%`}>
      <MemoryBar percent={percent} label={MEMORY_LEVEL_LOOK[getMemoryLevel(percent)].text} />
    </FactCard>
  );
}

interface FactCardProps {
  title: string;
  value: string | number;
  children: ReactNode;
}

function FactCard({ title, value, children }: FactCardProps): ReactElement {
  return (
    <section className="grid content-start gap-3 rounded-2xl border bg-card p-6 md:px-8">
      <h2 className="font-sans text-sm text-muted-foreground">{title}</h2>
      <p className="font-heading text-3xl font-semibold">{value}</p>
      {children}
    </section>
  );
}

function getQuestionCounts(questions: readonly QuestionDetail[]): string {
  const dueCount = questions.filter((question) => question.isDue).length;
  const starredCount = questions.filter((question) => question.isStarred).length;
  return `${dueCount} due today · ${starredCount} starred`;
}
