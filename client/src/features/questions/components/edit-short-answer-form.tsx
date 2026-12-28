import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { type ReactElement, useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { MAX_ANSWER_POINTS, QUESTION_TYPE } from '@/constants/questions';

import { useEditQuestion } from '../hooks/use-edit-question';
import { shortAnswerFormSchema } from '../schemas';
import type { QuestionDetail, ShortAnswerContent } from '../types';
import { EditQuestionForm } from './edit-question-form';
import { QuestionTextField } from './question-text-field';

interface EditShortAnswerFormProps {
  question: QuestionDetail;
  onSaved: () => void;
}

export function EditShortAnswerForm({ question, onSaved }: EditShortAnswerFormProps): ReactElement {
  const editing = useEditQuestion();
  const form = useForm<ShortAnswerContent>({
    resolver: zodResolver(shortAnswerFormSchema),
    defaultValues: toFormValues(question),
  });
  const { register } = form;
  const { errors } = form.formState;
  const submit = form.handleSubmit((content) => {
    editing.mutate({ questionId: question.questionId, content }, { onSuccess: onSaved });
  });

  return (
    <EditQuestionForm editing={editing} onSubmit={submit}>
      <QuestionTextField label="Question" error={errors.text?.message} {...register('text')} />
      <QuestionTextField
        label="Model answer"
        hint="The right answer you see after a review."
        error={errors.modelAnswer?.message}
        {...register('modelAnswer')}
      />
      <AnswerPointFields form={form} />
    </EditQuestionForm>
  );
}

interface AnswerPointFieldsProps {
  form: UseFormReturn<ShortAnswerContent>;
}

function AnswerPointFields({ form }: AnswerPointFieldsProps): ReactElement {
  const points = form.getValues('answerPoints');
  const { errors } = form.formState;
  const [shownCount, setShownCount] = useState(points.filter((point) => point !== '').length);

  return (
    <fieldset className="grid grid-cols-1 gap-3">
      <legend className="mb-3 grid gap-1 text-sm">
        <span className="font-medium">What a full answer must mention</span>
        <span className="text-muted-foreground">
          Your answers are graded by these points, so keep them in line with the model answer.
        </span>
      </legend>
      {points.slice(0, shownCount).map((_point, index) => (
        <QuestionTextField
          key={index}
          label={`Point ${index + 1}`}
          error={errors.answerPoints?.[index]?.message}
          {...form.register(`answerPoints.${index}`)}
        />
      ))}
      {shownCount < MAX_ANSWER_POINTS && (
        <Button
          variant="ghost"
          onClick={() => {
            setShownCount(shownCount + 1);
          }}
          className="justify-self-start text-primary hover:text-primary"
        >
          <Plus aria-hidden />
          Add a point
        </Button>
      )}
    </fieldset>
  );
}

/** Always gives all the points a question can have, so the learner can add the missing ones. */
function toFormValues(question: QuestionDetail): ShortAnswerContent {
  const { text, explanation, modelAnswer = '', answerPoints = [] } = question;
  return {
    type: QUESTION_TYPE.SHORT_ANSWER,
    text,
    explanation,
    modelAnswer,
    answerPoints: Array.from(
      { length: MAX_ANSWER_POINTS },
      (_, index) => answerPoints[index] ?? '',
    ),
  };
}
