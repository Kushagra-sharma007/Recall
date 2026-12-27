import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';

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
  const defaultValues = toFormValues(question);
  const { register, handleSubmit, formState } = useForm<ShortAnswerContent>({
    resolver: zodResolver(shortAnswerFormSchema),
    defaultValues,
  });
  const { errors } = formState;
  const submit = handleSubmit((content) => {
    editing.mutate({ questionId: question.questionId, content }, { onSuccess: onSaved });
  });

  return (
    <EditQuestionForm editing={editing} onSubmit={submit}>
      <QuestionTextField label="Question" error={errors.text?.message} {...register('text')} />
      <QuestionTextField
        label="Model answer"
        error={errors.modelAnswer?.message}
        {...register('modelAnswer')}
      />
      <fieldset className="grid grid-cols-1 gap-3">
        <legend className="mb-3 text-sm text-muted-foreground">
          Your answers are checked against these points
        </legend>
        {defaultValues.answerPoints.map((_point, index) => (
          <QuestionTextField
            key={index}
            label={`Point ${index + 1}`}
            error={errors.answerPoints?.[index]?.message}
            {...register(`answerPoints.${index}`)}
          />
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
