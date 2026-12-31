import { Pencil } from 'lucide-react';
import { type ReactElement, useState } from 'react';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import { QUESTION_TYPE } from '@/constants/questions';
import { cn } from '@/lib/utils';

import type { QuestionDetail } from '../types';
import { EditMcqForm } from './edit-mcq-form';
import { EditShortAnswerForm } from './edit-short-answer-form';

export function EditQuestionButton({ question }: { question: QuestionDetail }): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  function close(): void {
    setIsOpen(false);
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger
        aria-label={`Edit “${question.text}”`}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'rounded-full text-muted-foreground',
        )}
      >
        <Pencil aria-hidden />
      </AlertDialogTrigger>
      <AlertDialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto data-[size=default]:max-w-[calc(100%-2rem)] data-[size=default]:sm:max-w-xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Edit question</AlertDialogTitle>
          <AlertDialogDescription>Its next review date stays the same.</AlertDialogDescription>
        </AlertDialogHeader>
        {question.type === QUESTION_TYPE.MCQ ? (
          <EditMcqForm question={question} onSaved={close} />
        ) : (
          <EditShortAnswerForm question={question} onSaved={close} />
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
