import { Star } from 'lucide-react';
import type { ReactElement } from 'react';

import { CardHeader, CardLink } from '@/components/common/card-header';
import { ROUTES } from '@/constants/routes';

import type { Dashboard } from '../types';

type StarredCardProps = Pick<Dashboard, 'starredCount' | 'starredQuestions'>;

export function StarredCard({ starredCount, starredQuestions }: StarredCardProps): ReactElement {
  return (
    <section className="grid grid-cols-1 content-start gap-4 rounded-2xl border bg-card p-6">
      <CardHeader title="Starred questions">
        {starredCount > 0 && <CardLink to={ROUTES.STARRED}>See all {starredCount}</CardLink>}
      </CardHeader>
      {starredCount === 0 && (
        <p className="text-muted-foreground">
          Star a question during a session, and you find it here.
        </p>
      )}
      <ul className="grid grid-cols-1 divide-y empty:hidden">
        {starredQuestions.map(({ questionId, text }) => (
          <li key={questionId} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <Star className="mt-1 size-4 shrink-0 fill-current text-primary" aria-hidden />
            <span className="line-clamp-2 min-w-0 wrap-anywhere">{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
