import { Check, Minus, X } from 'lucide-react';

import { GRADE } from '@/constants/questions';

export const GRADE_LOOK = {
  [GRADE.CORRECT]: {
    text: 'Correct',
    Icon: Check,
    color: 'text-strong',
    badge: 'bg-strong/15 text-strong',
  },
  [GRADE.PARTIAL]: {
    text: 'Partial',
    Icon: Minus,
    color: 'text-fading',
    badge: 'bg-fading/15 text-fading',
  },
  [GRADE.WRONG]: { text: 'Wrong', Icon: X, color: 'text-weak', badge: 'bg-weak/15 text-weak' },
} as const;
