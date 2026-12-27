import { BookOpen, Check, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { Button, buttonVariants } from '@/components/ui/button';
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
      <ChecklistCard checklist={result.checklist} />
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
            ? 'You covered every key point of this lesson.'
            : 'Read the points you missed once more before you finish.'}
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

function ChecklistCard({ checklist }: { checklist: ChecklistItem[] }): ReactElement {
  return (
    <section className="rounded-2xl border bg-card p-6">
      <h2 className="border-b pb-4 text-xl font-semibold">Key points</h2>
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
      <div className="grid gap-1 pt-1">
        <p>{item.keyPoint}</p>
        <p className={cn('text-sm', color)}>{text}</p>
      </div>
    </li>
  );
}
