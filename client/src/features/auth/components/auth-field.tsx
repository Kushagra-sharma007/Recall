import { cn } from 'cn';
import type { LucideIcon } from 'lucide-react';
import { type ComponentProps, type ReactElement, type ReactNode, useId } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/** The browser paints a field that it fills in itself blue; the inset shadow covers that. */
const FIELD_COLOR = 'bg-[#0f1117] dark:bg-[#0f1117] autofill:inset-shadow-[0_0_0_40px_#0f1117]';

export interface AuthFieldProps extends ComponentProps<'input'> {
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
}

export function AuthField({
  label,
  icon: Icon,
  error,
  hint,
  trailing,
  ...inputProps
}: AuthFieldProps): ReactElement {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className="grid gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          {...inputProps}
          id={inputId}
          aria-invalid={error !== undefined}
          aria-describedby={message === undefined ? undefined : messageId}
          className={cn('h-10 pr-10 pl-9', FIELD_COLOR)}
        />
        {trailing}
      </div>
      {message !== undefined && (
        <FieldMessage
          id={messageId}
          text={message}
          variant={error === undefined ? 'hint' : 'error'}
        />
      )}
    </div>
  );
}

interface FieldMessageProps {
  id: string;
  text: string;
  variant: 'hint' | 'error';
}

function FieldMessage({ id, text, variant }: FieldMessageProps): ReactElement {
  return (
    <p
      id={id}
      className={cn('text-xs', variant === 'error' ? 'text-destructive' : 'text-muted-foreground')}
    >
      {text}
    </p>
  );
}
