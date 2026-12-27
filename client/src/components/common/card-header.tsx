import type { ReactElement, ReactNode } from 'react';
import { Link } from 'react-router';

interface CardHeaderProps {
  title: string;
  /** What is on the right side, for example a link to the whole list. */
  children?: ReactNode;
}

export function CardHeader({ title, children }: CardHeaderProps): ReactElement {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {children}
    </header>
  );
}

export function CardLink({ to, children }: { to: string; children: ReactNode }): ReactElement {
  return (
    <Link to={to} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
