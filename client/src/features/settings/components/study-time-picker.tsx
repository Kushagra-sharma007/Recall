import type { ReactElement } from 'react';

import { DAILY_MINUTES_OPTIONS } from '@/constants/settings';

import type { DailyMinutes } from '../types';
import { ChoiceChip } from './choice-chip';

interface StudyTimePickerProps {
  value: DailyMinutes;
  onChange: (minutes: DailyMinutes) => void;
}

export function StudyTimePicker({ value, onChange }: StudyTimePickerProps): ReactElement {
  return (
    <div className="grid grid-cols-4 gap-1 rounded-full border bg-secondary p-1">
      {DAILY_MINUTES_OPTIONS.map((minutes) => (
        <ChoiceChip
          key={minutes}
          isSelected={minutes === value}
          onClick={() => {
            onChange(minutes);
          }}
        >
          {minutes} min
        </ChoiceChip>
      ))}
    </div>
  );
}
