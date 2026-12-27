import { X } from 'lucide-react';
import type { ReactElement } from 'react';
import { generatePath, Link } from 'react-router';

import { ROUTES } from '@/constants/routes';
import { TOPIC_MODE } from '@/constants/topics';
import type { TopicDetail } from '@/features/topics/types';

import type { LessonStep } from '../types';
import { LessonSteps } from './lesson-steps';

interface LessonHeaderProps {
  topicId: string;
  dayNumber: number;
  /** Missing until the topic is loaded. */
  topic: TopicDetail | undefined;
  currentStep: LessonStep;
}

export function LessonHeader({
  topicId,
  dayNumber,
  topic,
  currentStep,
}: LessonHeaderProps): ReactElement {
  return (
    <header className="grid grid-cols-2 items-center gap-x-6 gap-y-4 px-6 py-6 text-sm md:px-10 lg:grid-cols-[1fr_auto_1fr]">
      <Link
        to={generatePath(ROUTES.TOPIC, { topicId })}
        className="flex w-fit items-center gap-2 font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <X className="size-4" aria-hidden />
        Save and exit
      </Link>
      <div className="order-last col-span-2 justify-self-center lg:order-none lg:col-span-1">
        <LessonSteps currentStep={currentStep} />
      </div>
      <p className="truncate text-right text-muted-foreground">
        {topic && getPlaceText(topic, dayNumber)}
      </p>
    </header>
  );
}

/** For example "Generative AI · Day 5 of 12". */
function getPlaceText({ title, mode, totalDays }: TopicDetail, dayNumber: number): string {
  return mode === TOPIC_MODE.PLAN ? `${title} · Day ${dayNumber} of ${totalDays}` : 'Single lesson';
}
