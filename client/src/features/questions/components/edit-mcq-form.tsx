import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement, ReactNode } from 'react';
import { useForm, type UseFormRegisterReturn } from 'react-hook-form';

import { QUESTION_TYPE } from '@/constants/questions';

import { useEditQuestion } from '../hooks/use-edit-question';
import { mcqFormSchema } from '../schemas';
import type { McqContent, QuestionDetail } from '../types';
import { EditQuestionForm } from './edit-question-form';
import { QuestionTextField } from './question-text-field';

interface EditMcqFormProps {
  question: QuestionDetail;
  onSaved: () => void;
}

export function EditMcqForm({ question, onSaved }: EditMcqFormProps): ReactElement {
  const { questionId, text, explanation, options = [], correctOptionId = '' } = question;
  const editing = useEditQuestion();
  const { register, handleSubmit, formState } = useForm<McqContent>({
    resolver: zodResolver(mcqFormSchema),
    defaultValues: { type: QUESTION_TYPE.MCQ, text, explanation, options, correctOptionId },
  });
  const { errors } = formState;
  const submit = handleSubmit((content) => {
    editing.mutate({ questionId, content }, { onSuccess: onSaved });
  });

  return (
    <EditQuestionForm editing={editing} onSubmit={submit}>
      <QuestionTextField label="Question" error={errors.text?.message} {...register('text')} />
      <fieldset className="grid grid-cols-1 gap-3">
        <legend className="mb-3 text-sm text-muted-foreground">Select the correct option</legend>
        {options.map(({ optionId }, index) => (
          <OptionRow key={optionId} optionId={optionId} radioField={register('correctOptionId')}>
            <QuestionTextField
              label={`Option ${optionId}`}
              className="min-w-0 flex-1"
              error={errors.options?.[index]?.text?.message}
              {...register(`options.${index}.text`)}
            />
          </OptionRow>
        ))}
      </fieldset>
      <QuestionTextField
        label="Explanation"
        error={errors.explanation?.message}
        {...register('explanation')}
      />
    </EditQuestionForm>
  );
}

interface OptionRowProps {
  optionId: string;
  radioField: UseFormRegisterReturn;
  children: ReactNode;
}

function OptionRow({ optionId, radioField, children }: OptionRowProps): ReactElement {
  return (
    <div className="flex gap-3">
      <input
        type="radio"
        value={optionId}
        aria-label={`Option ${optionId} is correct`}
        className="mt-8.5 size-4 shrink-0 scheme-dark accent-primary"
        {...radioField}
      />
      {children}
    </div>
  );
}
