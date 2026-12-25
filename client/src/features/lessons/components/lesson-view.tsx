import { EyeOff } from 'lucide-react';
import { type ReactElement, useState } from 'react';

import type { LessonPreview } from '../types';
import { DoneReadingCard } from './done-reading-card';
import { LessonKeyPoints } from './lesson-key-points';
import { LessonSources } from './lesson-sources';

export function LessonView({ lesson }: { lesson: LessonPreview }): ReactElement {
  const [hasRead, setHasRead] = useState(false);

  if (hasRead) {
    return <LessonHidden title={lesson.title} />;
  }

  return (
    <article className="grid grid-cols-1 gap-10">
      <header className="grid gap-4">
        <h1 className="text-4xl font-semibold md:text-[43px]">{lesson.title}</h1>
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
      <DoneReadingCard
        onDone={() => {
          setHasRead(true);
        }}
      />
    </article>
  );
}

function LessonHidden({ title }: { title: string }): ReactElement {
  return (
    <article className="grid gap-6">
      <h1 className="text-4xl font-semibold md:text-[43px]">{title}</h1>
      <section className="flex items-center gap-3 rounded-2xl border border-dashed p-6 text-muted-foreground">
        <EyeOff className="size-5 shrink-0" aria-hidden />
        The lesson is hidden now. Writing what you remember comes next.
      </section>
    </article>
  );
}
