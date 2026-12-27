import { ACTIVITY_LEVEL_MIN_COUNTS } from '@/constants/dashboard';

/** From a day without activity to a very active one. */
export const ACTIVITY_COLORS = [
  'bg-secondary',
  'bg-primary/25',
  'bg-primary/50',
  'bg-primary/75',
  'bg-primary',
] as const;

export function getActivityColor(count: number): string | undefined {
  const level = ACTIVITY_LEVEL_MIN_COUNTS.filter((minCount) => count >= minCount).length;
  return ACTIVITY_COLORS[level];
}
