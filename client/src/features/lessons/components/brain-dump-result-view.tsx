import { BookOpen, Check, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
import { useToday } from '@/features/settings/hooks/use-today';
import { formatUpcomingDay } from '@/lib/calendar-date';
import { cn } from '@/lib/utils';

import type { BrainDumpResult, ChecklistItem } from '../types';
import { ScoreRing } from './score-ring';

interface BrainDumpResultViewProps {
  result: BrainDumpResult;
  finishText: string;
  finishPath: string;
  onReadAgain: () => void;
}

export function BrainDumpResultView({
  result,
  finishText,
  finishPath,
  onReadAgain,
}: BrainDumpResultViewProps): ReactElement {
  return (
    <article className="grid grid-cols-1 gap-6">
      <ScoreCard result={result} />
      <ChecklistCard {...result} />
      {result.text && (
        <section className="grid gap-2 rounded-2xl border bg-card p-6">
          <h2 className="font-sans text-sm text-muted-foreground">What you wrote</h2>
          <p className="wrap-anywhere whitespace-pre-line">{result.text}</p>
        </section>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={onReadAgain}
          className="h-11 rounded-full px-6 font-semibold"
        >
          <BookOpen data-icon="inline-start" />
          Read key points again
        </Button>
        <Link
          to={finishPath}
          className={cn(buttonVariants(), 'h-11 rounded-full px-6 font-semibold')}
        >
          <Check data-icon="inline-start" />
          {finishText}
        </Link>
      </div>
    </article>
  );
}

function ScoreCard({ result }: { result: BrainDumpResult }): ReactElement {
  const { covered, total } = result;
  return (
    <section
      role="status"
      className="flex flex-col gap-6 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center"
    >
      <ScoreRing {...result} />
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold md:text-3xl">
          You remembered {covered} of {total} key points
        </h1>
        <p className="text-muted-foreground">
          {covered === total
            ? 'Every key point is now a question that comes back, so you do not forget it.'
            : 'Every key point is now a question. The ones you missed come back first.'}
        </p>
        {result.isApproximate && (
          <p className="text-sm text-muted-foreground">
            This result is approximate. The AI was not available, so only your words were compared.
          </p>
        )}
      </div>
    </section>
  );
}

type ChecklistCardProps = Pick<BrainDumpResult, 'checklist' | 'questionsCreated'>;

function ChecklistCard({ checklist, questionsCreated }: ChecklistCardProps): ReactElement {
  return (
    <section className="rounded-2xl border bg-card p-6">
      <div className="flex items-baseline justify-between gap-4 border-b pb-4">
        <h2 className="text-xl font-semibold">Key points</h2>
        <p className="text-sm text-muted-foreground">{questionsCreated} questions created</p>
      </div>
      <ul className="divide-y">
        {checklist.map((item) => (
          <ChecklistRow key={item.keyPoint} item={item} />
        ))}
      </ul>
    </section>
  );
}

const ROW_LOOK = {
  COVERED: { Icon: Check, text: 'You covered this', color: 'text-strong', circle: 'bg-strong/20' },
  MISSED: { Icon: X, text: 'Missed', color: 'text-weak', circle: 'bg-weak/20' },
} as const;

function ChecklistRow({ item }: { item: ChecklistItem }): ReactElement {
  const today = useToday();
  const { Icon, text, color, circle } = item.covered ? ROW_LOOK.COVERED : ROW_LOOK.MISSED;
  return (
    <li className="flex gap-4 py-4 last:pb-0">
      <span
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full',
          circle,
          color,
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
        <div className="grid gap-1 pt-1">
          <p>{item.keyPoint}</p>
          <p className={cn('text-sm', color)}>{text}</p>
        </div>
        {item.reviewDate && (
          <p className="shrink-0 rounded-full border bg-secondary px-3 py-1 text-xs font-semibold text-foreground/80">
            Review {formatUpcomingDay(item.reviewDate, today)}
          </p>
        )}
      </div>
    </li>
  );
}
