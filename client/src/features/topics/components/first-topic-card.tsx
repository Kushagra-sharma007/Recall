import type { ReactElement } from 'react';
import { Link } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

/** Shown to a learner without topics, on the Today page and on the Topics page. */
export function FirstTopicCard(): ReactElement {
  return (
    <section className="grid content-center justify-items-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center">
      <h2 className="text-xl font-semibold">What do you want to learn first?</h2>
      <p className="max-w-md text-muted-foreground">
        Type a topic or paste a link. Recall writes a short lesson, and brings back what you forget.
      </p>
      <Link
        to={ROUTES.ADD_TOPIC}
        className={cn(buttonVariants({ size: 'lg' }), 'mt-3 rounded-full px-6')}
      >
        Add your first topic
      </Link>
    </section>
  );
}
