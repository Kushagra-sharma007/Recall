import { MEMORY_LEVEL_MIN_PERCENT } from '@/constants/memory';

export type MemoryLevel = 'STRONG' | 'FADING' | 'WEAK';

export const MEMORY_LEVEL_LOOK = {
  STRONG: { text: 'Strong', background: 'bg-strong', color: 'text-strong' },
  FADING: { text: 'Fading', background: 'bg-fading', color: 'text-fading' },
  WEAK: { text: 'Weak', background: 'bg-weak', color: 'text-weak' },
} as const;

export function getMemoryLevel(percent: number): MemoryLevel {
  if (percent >= MEMORY_LEVEL_MIN_PERCENT.STRONG) {
    return 'STRONG';
  }
  return percent >= MEMORY_LEVEL_MIN_PERCENT.FADING ? 'FADING' : 'WEAK';
}
