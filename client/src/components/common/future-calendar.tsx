import { addDays, parseISO } from 'date-fns';
import type { ReactElement } from 'react';

import { Calendar } from '@/components/ui/calendar';
import { useToday } from '@/features/settings/hooks/use-today';
import { toCalendarDate } from '@/lib/calendar-date';

interface FutureCalendarProps {
  value: string | undefined;
  onPick: (date: string) => void;
}

/** A calendar where only days after today can be picked. */
export function FutureCalendar({ value, onPick }: FutureCalendarProps): ReactElement {
  const selectedDate = value ? parseISO(value) : undefined;
  const tomorrow = addDays(parseISO(useToday()), 1);

  return (
    <Calendar
      mode="single"
      required
      selected={selectedDate}
      defaultMonth={selectedDate ?? tomorrow}
      startMonth={tomorrow}
      disabled={{ before: tomorrow }}
      onSelect={(date) => {
        onPick(toCalendarDate(date));
      }}
      className="bg-transparent [--cell-size:--spacing(9)]"
    />
  );
}
