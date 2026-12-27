import { parseISO, startOfTomorrow } from 'date-fns';
import { CalendarDays, X } from 'lucide-react';
import { type ReactElement, useState } from 'react';

import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatFullDate, toCalendarDate } from '@/lib/calendar-date';

interface TargetDateFieldProps {
  value?: string;
  onChange: (date: string) => void;
  onClear: () => void;
}

export function TargetDateField({ value, onChange, onClear }: TargetDateFieldProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex h-12 items-center rounded-xl border bg-secondary">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger className="flex h-full flex-1 items-center gap-3 rounded-xl px-4 text-left">
          <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
          {value ? (
            formatFullDate(value)
          ) : (
            <span className="text-muted-foreground">Choose a date</span>
          )}
        </PopoverTrigger>
        <PopoverContent align="start" initialFocus={findDayToFocus} className="w-auto">
          <FutureDateCalendar
            value={value}
            onPick={(date) => {
              onChange(date);
              setIsOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {value && <ClearButton onClick={onClear} />}
    </div>
  );
}

interface FutureDateCalendarProps {
  value?: string;
  onPick: (date: string) => void;
}

function FutureDateCalendar({ value, onPick }: FutureDateCalendarProps): ReactElement {
  const selectedDate = value ? parseISO(value) : undefined;
  const tomorrow = startOfTomorrow();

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
      className="[--cell-size:--spacing(9)]"
    />
  );
}

// Only one day has this tab index: the chosen date, or else the first day that can be picked.
function findDayToFocus(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-slot="calendar"] td button[tabindex="0"]');
}

function ClearButton({ onClick }: { onClick: () => void }): ReactElement {
  return (
    <button
      type="button"
      aria-label="Clear the date"
      onClick={onClick}
      className="flex h-full w-12 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground"
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}
