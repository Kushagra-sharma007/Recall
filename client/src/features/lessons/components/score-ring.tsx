import type { ReactElement } from 'react';

import { MEMORY_LEVEL_MIN_PERCENT } from '@/constants/memory';

import type { BrainDumpResult } from '../types';

const RING = { cx: 50, cy: 50, r: 43, fill: 'none', strokeWidth: 12 } as const;

type ScoreRingProps = Pick<BrainDumpResult, 'covered' | 'total' | 'scorePercent'>;

export function ScoreRing({ covered, total, scorePercent }: ScoreRingProps): ReactElement {
  return (
    <div className="relative size-24 shrink-0" aria-hidden>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle {...RING} className="stroke-border" />
        {covered > 0 && (
          <circle
            {...RING}
            pathLength={100}
            strokeDasharray={`${scorePercent} 100`}
            strokeLinecap="round"
            className={getScoreColor(scorePercent)}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-heading text-xl font-semibold">
        {covered}/{total}
      </span>
    </div>
  );
}

function getScoreColor(scorePercent: number): string {
  if (scorePercent >= MEMORY_LEVEL_MIN_PERCENT.STRONG) {
    return 'stroke-strong';
  }
  return scorePercent >= MEMORY_LEVEL_MIN_PERCENT.FADING ? 'stroke-fading' : 'stroke-weak';
}
