import { CalendarDays } from 'lucide-react';
import type { ReactElement } from 'react';

import { FutureDatePopover } from '@/components/common/future-date-popover';
import { PopoverTrigger } from '@/components/ui/popover';
import { REVISIT_OPTION } from '@/constants/questions';
import { FormAlert } from '@/features/auth/components/form-alert';
import { ChoiceChip } from '@/features/settings/components/choice-chip';
import { useToday } from '@/features/settings/hooks/use-today';
import { formatUpcomingDay } from '@/lib/calendar-date';

import { useReviewDate } from '../hooks/use-review-date';
import type { ReviewResult } from '../types';

const DAY_CHOICES = [
  { option: REVISIT_OPTION.TOMORROW, text: 'Tomorrow' },
  { option: REVISIT_OPTION.THREE_DAYS, text: '3 days' },
  { option: REVISIT_OPTION.ONE_WEEK, text: '1 week' },
] as const;

export function ReviewDatePicker({ result }: { result: ReviewResult }): ReactElement {
  const { option: chosenOption, date, error, changeDate } = useReviewDate(result);
  const today = useToday();
  const { RECOMMENDED, CUSTOM_DATE } = REVISIT_OPTION;
  const recommendedDay = formatUpcomingDay(result.recommendedDate, today);
  const choices = [
    { option: RECOMMENDED, text: `Recommended · ${recommendedDay}` },
    ...DAY_CHOICES,
  ];

  return (
    <section className="grid grid-cols-1 gap-4 border-t pt-5">
      <h3 role="status" className="font-sans text-sm font-semibold">
        Review again {formatUpcomingDay(date, today)}
        {chosenOption !== RECOMMENDED && ' · you changed this'}
      </h3>
      <div role="group" aria-label="Next review date" className="flex flex-wrap gap-2">
        {choices.map(({ option, text }) => (
          <ChoiceChip
            key={option}
            className="border"
            isSelected={option === chosenOption}
            onClick={() => {
              changeDate(option);
            }}
          >
            {text}
          </ChoiceChip>
        ))}
        <CustomDateChip
          value={chosenOption === CUSTOM_DATE ? date : undefined}
          onPick={(pickedDate) => {
            changeDate(CUSTOM_DATE, pickedDate);
          }}
        />
      </div>
      {error && <FormAlert message={error.message} />}
    </section>
  );
}

interface CustomDateChipProps {
  /** Missing while another choice is selected. */
  value: string | undefined;
  onPick: (date: string) => void;
}

function CustomDateChip({ value, onPick }: CustomDateChipProps): ReactElement {
  return (
    <FutureDatePopover
      value={value}
      onPick={onPick}
      trigger={
        <PopoverTrigger
          render={
            <ChoiceChip
              isSelected={value !== undefined}
              className="inline-flex items-center gap-2 border"
            />
          }
        >
          <CalendarDays className="size-4" aria-hidden />
          Pick a date
        </PopoverTrigger>
      }
    />
  );
}
