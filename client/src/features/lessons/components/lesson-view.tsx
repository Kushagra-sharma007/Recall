import type { ReactElement } from 'react';

import { LESSON_MINUTES } from '@/constants/lessons';

import type { LessonDetail } from '../types';
import { DoneReadingCard } from './done-reading-card';
import { LessonKeyPoints } from './lesson-key-points';
import { LessonSources } from './lesson-sources';

interface LessonViewProps {
  lesson: LessonDetail;
  onDone: () => void;
}

export function LessonView({ lesson, onDone }: LessonViewProps): ReactElement {
  return (
    <article className="grid grid-cols-1 gap-10">
      <header className="grid gap-4">
        <p className="text-sm text-muted-foreground">About {LESSON_MINUTES} minutes</p>
        <h1 className="text-4xl font-semibold wrap-anywhere md:text-[43px]">{lesson.title}</h1>
        <p className="text-lg text-muted-foreground">{lesson.overview}</p>
      </header>
      <LessonKeyPoints keyPoints={lesson.keyPoints} />
      <section className="grid gap-3 rounded-2xl border bg-card p-6">
        <h2 className="text-xl font-semibold">Example</h2>
        <p className="rounded-xl bg-secondary px-4 py-3">{lesson.example}</p>
      </section>
      <section className="grid gap-3">
        <h2 className="text-2xl font-semibold">Common mistakes</h2>
        <ul className="list-disc space-y-1 pl-6">
          {lesson.commonMistakes.map((mistake) => (
            <li key={mistake}>{mistake}</li>
          ))}
        </ul>
      </section>
      <LessonSources sources={lesson.sources} />
      {lesson.brainDump ? (
        <DoneReadingCard
          note="Your result does not change when you read the lesson again."
          buttonText="Back to my result"
          onDone={onDone}
        />
      ) : (
        <DoneReadingCard
          note="The key points will be hidden while you write what you remember."
          buttonText="I've read it"
          onDone={onDone}
        />
      )}
    </article>
  );
}
