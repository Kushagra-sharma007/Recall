import { parseISO, startOfTomorrow } from 'date-fns';
import { type ReactElement, useState } from 'react';

import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent } from '@/components/ui/popover';
import { toCalendarDate } from '@/lib/calendar-date';

interface FutureDatePopoverProps {
  /** A PopoverTrigger, the button that opens the calendar. */
  trigger: ReactElement;
  value: string | undefined;
  onPick: (date: string) => void;
}

/** A calendar where only days after today can be picked. */
export function FutureDatePopover({
  trigger,
  value,
  onPick,
}: FutureDatePopoverProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const selectedDate = value ? parseISO(value) : undefined;
  const tomorrow = startOfTomorrow();

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      {trigger}
      <PopoverContent align="start" initialFocus={findDayToFocus} className="w-auto">
        <Calendar
          mode="single"
          required
          selected={selectedDate}
          defaultMonth={selectedDate ?? tomorrow}
          startMonth={tomorrow}
          disabled={{ before: tomorrow }}
          onSelect={(date) => {
            onPick(toCalendarDate(date));
            setIsOpen(false);
          }}
          className="[--cell-size:--spacing(9)]"
        />
      </PopoverContent>
    </Popover>
  );
}

// Only one day has this tab index: the chosen date, or else the first day that can be picked.
function findDayToFocus(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-slot="calendar"] td button[tabindex="0"]');
}
