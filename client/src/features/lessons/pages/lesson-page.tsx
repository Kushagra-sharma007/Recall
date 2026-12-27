import { EyeOff } from 'lucide-react';
import { type ReactElement, useState } from 'react';
import { useParams } from 'react-router';

import { LoadError } from '@/components/common/load-error';
import { LESSON_STEP } from '@/constants/lessons';
import { NOT_FOUND_CODE } from '@/constants/topics';
import { useTopic } from '@/features/topics/hooks/use-topics';
import type { ApiError } from '@/lib/api-error';

import { LessonHeader } from '../components/lesson-header';
import { LessonView } from '../components/lesson-view';
import { useLesson } from '../hooks/use-lesson';
import type { LessonDetail, LessonStep } from '../types';

export function LessonPage(): ReactElement {
  const { topicId = '', dayNumber: dayText } = useParams();
  const dayNumber = Number(dayText);
  const { data: topic } = useTopic(topicId);
  const lessonQuery = useLesson({ topicId, dayNumber });
  const [step, setStep] = useState<LessonStep>(LESSON_STEP.READ);

  return (
    <>
      <LessonHeader topicId={topicId} dayNumber={dayNumber} topic={topic} currentStep={step} />
      <main className="mx-auto max-w-3xl px-6 pt-8 pb-16">
        {lessonQuery.isPending && <WritingLesson />}
        {lessonQuery.isError && (
          <LessonError error={lessonQuery.error} onRetry={() => void lessonQuery.refetch()} />
        )}
        {lessonQuery.isSuccess && (
          <CurrentStep
            step={step}
            lesson={lessonQuery.data}
            onRead={() => {
              setStep(LESSON_STEP.WRITE);
            }}
          />
        )}
      </main>
    </>
  );
}

interface CurrentStepProps {
  step: LessonStep;
  lesson: LessonDetail;
  onRead: () => void;
}

function CurrentStep({ step, lesson, onRead }: CurrentStepProps): ReactElement {
  return step === LESSON_STEP.READ ? (
    <LessonView lesson={lesson} onDone={onRead} />
  ) : (
    <LessonHidden title={lesson.title} />
  );
}

function WritingLesson(): ReactElement {
  return (
    <div role="status" className="grid gap-2 py-16 text-center">
      <p className="text-lg font-medium">Finding sources and writing your lesson…</p>
      <p className="text-sm text-muted-foreground">
        This happens only the first time. After that the lesson is saved.
      </p>
    </div>
  );
}

function LessonHidden({ title }: { title: string }): ReactElement {
  return (
    <article className="grid gap-6">
      <h1 className="text-4xl font-semibold wrap-anywhere md:text-[43px]">{title}</h1>
      <section className="flex items-center gap-3 rounded-2xl border border-dashed p-6 text-muted-foreground">
        <EyeOff className="size-5 shrink-0" aria-hidden />
        The lesson is hidden now. Writing what you remember comes next.
      </section>
    </article>
  );
}

function LessonError({ error, onRetry }: { error: ApiError; onRetry: () => void }): ReactElement {
  if (error.code !== NOT_FOUND_CODE) {
    return <LoadError message={error.message} onRetry={onRetry} />;
  }
  return (
    <div>
      <h1 className="text-2xl font-semibold">This lesson doesn't exist</h1>
      <p className="mt-2 text-muted-foreground">
        Its topic may have been deleted, or the link is wrong.
      </p>
    </div>
  );
}
