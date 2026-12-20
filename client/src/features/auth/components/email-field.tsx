import { Mail } from 'lucide-react';
import type { ReactElement } from 'react';

import { AuthField, type AuthFieldProps } from './auth-field';

type EmailFieldProps = Omit<AuthFieldProps, 'label' | 'icon' | 'type'>;

export function EmailField(props: EmailFieldProps): ReactElement {
  return (
    <AuthField
      label="Email"
      icon={Mail}
      type="email"
      autoComplete="email"
      placeholder="you@example.com"
      {...props}
    />
  );
}
