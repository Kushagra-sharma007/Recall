import { type ReactElement, type ReactNode, useState } from 'react';
import { generatePath, useParams } from 'react-router';

import { LoadError } from '@/components/common/load-error';
import { LESSON_STEP } from '@/constants/lessons';
import { ROUTES } from '@/constants/routes';
import { NOT_FOUND_CODE, TOPIC_MODE } from '@/constants/topics';
import { useTopic } from '@/features/topics/hooks/use-topics';
import type { TopicDetail } from '@/features/topics/types';
import type { ApiError } from '@/lib/api-error';
import { getDraft, hasDraft, saveDraft } from '@/lib/draft-storage';
import { usePageTitle } from '@/lib/use-page-title';

import { BrainDumpForm } from '../components/brain-dump-form';
import { BrainDumpResultView } from '../components/brain-dump-result-view';
import { LessonHeader } from '../components/lesson-header';
import { LessonTitle } from '../components/lesson-title';
import { LessonView } from '../components/lesson-view';
import { useLesson } from '../hooks/use-lesson';
import type { LessonDetail, LessonStep } from '../types';

export function LessonPage(): ReactElement {
  const { topicId = '', dayNumber: dayText } = useParams();
  const dayNumber = Number(dayText);
  const { data: topic } = useTopic(topicId);
  const lessonQuery = useLesson({ topicId, dayNumber });
  const [chosenStep, setChosenStep] = useState<LessonStep>();
  const step = chosenStep ?? getFirstStep(lessonQuery.data);
  usePageTitle(topic && getTabName(topic, dayNumber));

  function showStep(newStep: LessonStep): void {
    setChosenStep(newStep);
    window.scrollTo(0, 0);
  }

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
            title={
              <LessonTitle
                lessonTitle={lessonQuery.data.title}
                dayNumber={dayNumber}
                topic={topic}
              />
            }
            finishText={getFinishText(topic, dayNumber)}
            finishPath={generatePath(ROUTES.TOPIC, { topicId })}
            onStepChange={showStep}
          />
        )}
      </main>
    </>
  );
}

/** For example "Generative AI: Day 4". */
function getTabName({ title, mode }: TopicDetail, dayNumber: number): string {
  return mode === TOPIC_MODE.PLAN ? `${title}: Day ${dayNumber}` : `${title}: Lesson`;
}

/** A lesson opens at the step where the learner left it. */
function getFirstStep(lesson: LessonDetail | undefined): LessonStep {
  if (lesson?.brainDump) {
    return LESSON_STEP.CHECK;
  }
  return lesson && hasDraft(lesson.lessonId) ? LESSON_STEP.WRITE : LESSON_STEP.READ;
}

function getFinishText(topic: TopicDetail | undefined, dayNumber: number): string {
  return topic?.mode === TOPIC_MODE.SINGLE_LESSON ? 'Finish lesson' : `Finish Day ${dayNumber}`;
}

interface CurrentStepProps {
  step: LessonStep;
  lesson: LessonDetail;
  title: ReactNode;
  finishText: string;
  finishPath: string;
  onStepChange: (step: LessonStep) => void;
}

function CurrentStep({
  step,
  lesson,
  title,
  onStepChange,
  ...finish
}: CurrentStepProps): ReactElement {
  if (step === LESSON_STEP.CHECK && lesson.brainDump) {
    return (
      <BrainDumpResultView
        {...finish}
        result={lesson.brainDump}
        onReadAgain={() => {
          onStepChange(LESSON_STEP.READ);
        }}
      />
    );
  }
  if (step === LESSON_STEP.WRITE) {
    return (
      <BrainDumpForm
        lessonId={lesson.lessonId}
        onChecked={() => {
          onStepChange(LESSON_STEP.CHECK);
        }}
      />
    );
  }
  return (
    <LessonView
      lesson={lesson}
      title={title}
      onDone={() => {
        finishReading(lesson, onStepChange);
      }}
    />
  );
}

function finishReading(
  { lessonId, brainDump }: LessonDetail,
  onStepChange: (step: LessonStep) => void,
): void {
  if (brainDump) {
    onStepChange(LESSON_STEP.CHECK);
    return;
  }
  // From now on the lesson opens at this step, also when nothing was written yet.
  saveDraft(lessonId, getDraft(lessonId));
  onStepChange(LESSON_STEP.WRITE);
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
