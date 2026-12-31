import { useState, type ReactElement } from 'react';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import {
  isValidClockTime,
  joinTimeOfDay,
  listWholeHours,
  splitTimeOfDay,
  type DayPeriod,
} from '@/lib/time';

import { ChoiceChip } from './choice-chip';

const WHOLE_HOURS = listWholeHours();
const HOUR_LIST_SHIFT_TO_PILL_EDGE = -73;
const DAY_PERIODS: readonly DayPeriod[] = ['AM', 'PM'];

interface CustomTimeSelectProps {
  value: string;
  onChange: (time: string) => void;
}

export function CustomTimeSelect({ value, onChange }: CustomTimeSelectProps): ReactElement {
  const { clockTime, period } = splitTimeOfDay(value);

  return (
    <div className="flex w-fit items-center gap-1 rounded-full border border-input bg-secondary p-1">
      <ClockTimeInput
        key={value}
        clockTime={clockTime}
        onCommit={(newClockTime) => {
          onChange(joinTimeOfDay(newClockTime, period));
        }}
      />
      <HourSelect
        clockTime={clockTime}
        onPick={(newClockTime) => {
          onChange(joinTimeOfDay(newClockTime, period));
        }}
      />
      <div role="group" aria-label="AM or PM" className="flex gap-1 border-l pl-1">
        {DAY_PERIODS.map((dayPeriod) => (
          <ChoiceChip
            key={dayPeriod}
            isSelected={dayPeriod === period}
            className="py-1 sm:px-3"
            onClick={() => {
              onChange(joinTimeOfDay(clockTime, dayPeriod));
            }}
          >
            {dayPeriod}
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}

interface ClockTimeInputProps {
  clockTime: string;
  onCommit: (clockTime: string) => void;
}

function ClockTimeInput({ clockTime, onCommit }: ClockTimeInputProps): ReactElement {
  const [draft, setDraft] = useState(clockTime);

  function commitDraft(): void {
    const text = draft.trim();
    if (isValidClockTime(text)) {
      onCommit(text);
    } else {
      setDraft(clockTime);
    }
  }

  return (
    <Input
      aria-label="Custom reminder time"
      placeholder="9:15"
      inputMode="numeric"
      className="h-8 w-16 rounded-full border-0 bg-transparent pr-0 pl-3 dark:bg-transparent"
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={commitDraft}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.currentTarget.blur();
        }
      }}
    />
  );
}

interface HourSelectProps {
  clockTime: string;
  onPick: (clockTime: string) => void;
}

function HourSelect({ clockTime, onPick }: HourSelectProps): ReactElement {
  return (
    <Select
      value={WHOLE_HOURS.includes(clockTime) ? clockTime : null}
      onValueChange={(hour) => {
        if (hour !== null) {
          onPick(hour);
        }
      }}
    >
      <SelectTrigger
        aria-label="Pick a whole hour"
        className="h-8 rounded-full border-0 bg-transparent px-1.5 dark:bg-transparent dark:hover:bg-transparent"
      />
      <SelectContent
        alignItemWithTrigger={false}
        align="start"
        alignOffset={HOUR_LIST_SHIFT_TO_PILL_EDGE}
        className="max-h-72 w-53 min-w-0 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent"
      >
        {WHOLE_HOURS.map((hour) => (
          <SelectItem key={hour} value={hour} className="pl-4">
            {hour}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
