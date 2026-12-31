import { LogOut, User } from 'lucide-react';
import type { ReactElement } from 'react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLogout } from '@/features/auth/hooks/use-logout';
import { getEmail } from '@/lib/email-storage';

export function ProfileMenu(): ReactElement {
  const logout = useLogout();
  const email = getEmail();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open profile menu"
        className="flex size-9 items-center justify-center rounded-full bg-primary-soft font-heading text-sm font-semibold text-primary ring-1 ring-primary/30 transition-colors hover:ring-primary/60"
      >
        {email === undefined ? <User className="size-4" /> : email.charAt(0).toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" sideOffset={8} className="w-auto max-w-64">
        {email !== undefined && (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            logout();
          }}
        >
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
