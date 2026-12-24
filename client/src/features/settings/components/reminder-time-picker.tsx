import { useState, type ReactElement } from 'react';

import { REMINDER_TIME_OPTIONS } from '@/constants/settings';
import { formatTimeOfDay } from '@/lib/time';

import { ChoiceChip } from './choice-chip';
import { CustomTimeSelect } from './custom-time-select';

interface ReminderTimePickerProps {
  value: string;
  onChange: (time: string) => void;
}

export function ReminderTimePicker({ value, onChange }: ReminderTimePickerProps): ReactElement {
  const [isCustom, setIsCustom] = useState(
    () => !REMINDER_TIME_OPTIONS.some((time) => time === value),
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {REMINDER_TIME_OPTIONS.map((time) => (
        <ChoiceChip
          key={time}
          className="border"
          isSelected={!isCustom && time === value}
          onClick={() => {
            setIsCustom(false);
            onChange(time);
          }}
        >
          {formatTimeOfDay(time)}
        </ChoiceChip>
      ))}
      <ChoiceChip
        className="border"
        isSelected={isCustom}
        onClick={() => {
          setIsCustom(true);
        }}
      >
        Custom
      </ChoiceChip>
      {isCustom && <CustomTimeSelect value={value} onChange={onChange} />}
    </div>
  );
}
