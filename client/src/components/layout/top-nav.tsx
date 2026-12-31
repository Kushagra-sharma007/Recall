import { Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link, NavLink } from 'react-router';

import { RecallLogo } from '@/components/common/recall-logo';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { ProfileMenu } from '@/features/auth/components/profile-menu';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  path: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Today', path: ROUTES.TODAY },
  { label: 'Topics', path: ROUTES.TOPICS },
  { label: 'Starred', path: ROUTES.STARRED },
  { label: 'Settings', path: ROUTES.SETTINGS },
];

export function TopNav(): ReactElement {
  return (
    <header className="sticky top-4 z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-36 header-veil md:h-24"
      />
      <Link to={ROUTES.TODAY} className="justify-self-start">
        <RecallLogo />
      </Link>
      <PillNav />
      <div className="justify-self-end">
        <ProfileMenu />
      </div>
    </header>
  );
}

function PillNav(): ReactElement {
  return (
    <div className="order-last w-full rounded-full bg-linear-to-b from-foreground/35 to-foreground/5 p-px shadow-lg md:order-0 md:w-auto">
      <nav className="flex items-center gap-0.5 overflow-x-auto rounded-full scrollbar-none bg-card/90 p-1.5 backdrop-blur">
        {NAV_ITEMS.map((item) => (
          <NavItemLink key={item.path} item={item} />
        ))}
        <Link
          to={ROUTES.ADD_TOPIC}
          aria-label="Add topic"
          className={cn(buttonVariants(), 'ml-auto rounded-full md:ml-2')}
        >
          <Plus />
          <span className="hidden sm:inline">Add topic</span>
        </Link>
      </nav>
    </div>
  );
}

function NavItemLink({ item }: { item: NavItem }): ReactElement {
  return (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        cn(
          'rounded-full px-2 py-1.5 text-sm whitespace-nowrap transition-colors sm:px-4',
          isActive
            ? 'bg-primary-soft font-medium text-primary'
            : 'text-muted-foreground hover:text-foreground',
        )
      }
    >
      {item.label}
    </NavLink>
  );
}
