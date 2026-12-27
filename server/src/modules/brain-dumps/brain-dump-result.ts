import type { BrainDumpRecord } from './brain-dump.model';
import type { BrainDumpResult, ChecklistItem } from './brain-dump.types';

export function toBrainDumpResult(brainDump: BrainDumpRecord): BrainDumpResult {
  const { text, checklist, scorePercent, isApproximate } = brainDump;
  return {
    text,
    covered: countCovered(checklist),
    total: checklist.length,
    scorePercent,
    isApproximate,
    checklist,
  };
}

export function countCovered(checklist: readonly ChecklistItem[]): number {
  return checklist.filter((item) => item.covered).length;
}
