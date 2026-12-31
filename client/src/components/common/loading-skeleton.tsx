import { Fragment, type ReactElement, type ReactNode } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface LoadingSkeletonProps {
  /** Screen readers say this instead of the empty boxes. */
  label: string;
  className?: string;
  children: ReactNode;
}

/** The empty shape of a page or a card while its data loads. */
export function LoadingSkeleton({
  label,
  className,
  children,
}: LoadingSkeletonProps): ReactElement {
  return (
    <>
      <p role="status" className="sr-only">
        {label}
      </p>
      <div aria-hidden className={className}>
        {children}
      </div>
    </>
  );
}

/** The grey of shadcn is almost invisible on our cards, so this uses the colour of empty bars. */
export function SkeletonBox({ className }: { className: string }): ReactElement {
  return <Skeleton className={cn('max-w-full bg-track motion-reduce:animate-none', className)} />;
}

export function SkeletonRepeat({
  count,
  children,
}: {
  count: number;
  children: ReactNode;
}): ReactElement {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Fragment key={index}>{children}</Fragment>
      ))}
    </>
  );
}
