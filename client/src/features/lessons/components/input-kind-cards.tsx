import { BookOpen, Link, type LucideIcon, Video } from 'lucide-react';
import type { ReactElement } from 'react';

interface InputKind {
  icon: LucideIcon;
  title: string;
  description: string;
}

const INPUT_KINDS: InputKind[] = [
  {
    icon: BookOpen,
    title: 'A topic',
    description: 'Type any subject. Recall finds good sources for you.',
  },
  {
    icon: Link,
    title: 'An article link',
    description: 'Paste a blog post or docs page. Long pages become a plan.',
  },
  {
    icon: Video,
    title: 'A YouTube link',
    description: 'Paste a video. Its sections are turned into lessons.',
  },
];

/** Shows what can be typed into the box above it. */
export function InputKindCards(): ReactElement {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {INPUT_KINDS.map(({ icon: Icon, title, description }) => (
        <li key={title} className="grid content-start gap-3 rounded-3xl border bg-card p-6">
          <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
            <Icon className="size-5" aria-hidden />
          </span>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </li>
      ))}
    </ul>
  );
}
