import { ExternalLink } from 'lucide-react';
import type { ReactElement } from 'react';

/** The page or video that a topic started from. */
export function TopicSourceLink({ url }: { url: string }): ReactElement {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      <ExternalLink className="size-4" aria-hidden />
      From {new URL(url).hostname.replace(/^www\./, '')}
    </a>
  );
}
