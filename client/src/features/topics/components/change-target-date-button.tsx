import { CalendarDays } from 'lucide-react';
import { type ReactElement, useState } from 'react';

import { DialogFooter } from '@/components/common/dialog-footer';
import { FutureCalendar } from '@/components/common/future-calendar';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';
import { formatFullDate } from '@/lib/calendar-date';
import { cn } from '@/lib/utils';

import { useUpdateTopic } from '../hooks/use-topic-plan';
import type { TopicSummary } from '../types';

type TargetDateProps = Pick<TopicSummary, 'topicId' | 'targetDate'>;

export function ChangeTargetDateButton(topic: TargetDateProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const title = topic.targetDate ? 'Change target date' : 'Set target date';

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger
        className={cn(buttonVariants({ variant: 'secondary' }), 'h-11 rounded-full border px-5')}
      >
        <CalendarDays aria-hidden />
        {title}
      </AlertDialogTrigger>
      <AlertDialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            When do you need this topic? No review is planned after that day.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <TargetDateForm
          {...topic}
          onSaved={() => {
            setIsOpen(false);
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface TargetDateFormProps extends TargetDateProps {
  onSaved: () => void;
}

function TargetDateForm({ topicId, targetDate, onSaved }: TargetDateFormProps): ReactElement {
  const [chosenDate, setChosenDate] = useState(targetDate);
  const update = useUpdateTopic(topicId);

  function save(newDate: string | null): void {
    update.mutate({ targetDate: newDate }, { onSuccess: onSaved });
  }

  return (
    <>
      <div className="justify-self-center">
        <FutureCalendar value={chosenDate} onPick={setChosenDate} />
      </div>
      <p role="status" className="text-center text-sm text-muted-foreground">
        {chosenDate ? `Need by ${formatFullDate(chosenDate)}` : 'No date chosen'}
      </p>
      {update.error && <FormAlert message={update.error.message} />}
      <DialogFooter>
        {targetDate && (
          <RemoveDateButton
            isDisabled={update.isPending}
            onClick={() => {
              save(null);
            }}
          />
        )}
        <AlertDialogCancel disabled={update.isPending}>Cancel</AlertDialogCancel>
        <Button
          disabled={update.isPending || !chosenDate || chosenDate === targetDate}
          onClick={() => {
            save(chosenDate ?? null);
          }}
        >
          {update.isPending ? 'Saving…' : 'Save date'}
        </Button>
      </DialogFooter>
    </>
  );
}

interface RemoveDateButtonProps {
  isDisabled: boolean;
  onClick: () => void;
}

function RemoveDateButton({ isDisabled, onClick }: RemoveDateButtonProps): ReactElement {
  return (
    <Button
      variant="ghost"
      disabled={isDisabled}
      onClick={onClick}
      className="text-destructive hover:text-destructive sm:mr-auto"
    >
      Remove date
    </Button>
  );
}
