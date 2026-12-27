import { MEMORY_LEVEL_MIN_PERCENT } from '@/constants/memory';

export type MemoryLevel = 'STRONG' | 'FADING' | 'WEAK';

export function getMemoryLevel(percent: number): MemoryLevel {
  if (percent >= MEMORY_LEVEL_MIN_PERCENT.STRONG) {
    return 'STRONG';
  }
  return percent >= MEMORY_LEVEL_MIN_PERCENT.FADING ? 'FADING' : 'WEAK';
}
