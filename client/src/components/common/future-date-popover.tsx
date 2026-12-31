import { type ReactElement, useState } from 'react';

import { Popover, PopoverContent } from '@/components/ui/popover';

import { FutureCalendar } from './future-calendar';

interface FutureDatePopoverProps {
  /** A PopoverTrigger, the button that opens the calendar. */
  trigger: ReactElement;
  value: string | undefined;
  onPick: (date: string) => void;
}

export function FutureDatePopover({
  trigger,
  value,
  onPick,
}: FutureDatePopoverProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      {trigger}
      <PopoverContent align="start" initialFocus={findDayToFocus} className="w-auto">
        <FutureCalendar
          value={value}
          onPick={(date) => {
            onPick(date);
            setIsOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

// Only one day has this tab index: the chosen date, or else the first day that can be picked.
function findDayToFocus(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-slot="calendar"] td button[tabindex="0"]');
}
