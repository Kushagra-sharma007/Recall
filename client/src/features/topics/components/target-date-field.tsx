import { CalendarDays, X } from 'lucide-react';
import type { ReactElement } from 'react';

import { FutureDatePopover } from '@/components/common/future-date-popover';
import { PopoverTrigger } from '@/components/ui/popover';
import { formatFullDate } from '@/lib/calendar-date';

interface TargetDateFieldProps {
  value?: string;
  onChange: (date: string) => void;
  onClear: () => void;
}

export function TargetDateField({ value, onChange, onClear }: TargetDateFieldProps): ReactElement {
  return (
    <div className="flex h-12 items-center rounded-xl border bg-secondary">
      <FutureDatePopover
        value={value}
        onPick={onChange}
        trigger={
          <PopoverTrigger className="flex h-full flex-1 items-center gap-3 rounded-xl px-4 text-left">
            <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
            {value ? (
              formatFullDate(value)
            ) : (
              <span className="text-muted-foreground">Choose a date</span>
            )}
          </PopoverTrigger>
        }
      />
      {value && <ClearButton onClick={onClear} />}
    </div>
  );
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
