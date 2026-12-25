import type { ReactElement } from 'react';

export function LessonKeyPoints({ keyPoints }: { keyPoints: string[] }): ReactElement {
  return (
    <section>
      <h2 className="border-b pb-3 text-2xl font-semibold">Key points</h2>
      <ol className="divide-y">
        {keyPoints.map((keyPoint, index) => (
          <li key={keyPoint} className="flex gap-4 py-4">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
              {index + 1}
            </span>
            <span className="pt-0.5">{keyPoint}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
