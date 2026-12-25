import { ExternalLink, FileText } from 'lucide-react';
import type { ReactElement } from 'react';

import type { LessonSource } from '../types';

export function LessonSources({ sources }: { sources: LessonSource[] }): ReactElement {
  return (
    <section>
      <h2 className="border-b pb-3 text-2xl font-semibold">Sources</h2>
      <ul className="divide-y">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 py-3 hover:text-primary"
            >
              <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{source.title}</span>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {new URL(source.url).hostname.replace(/^www\./, '')}
              </span>
              <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
