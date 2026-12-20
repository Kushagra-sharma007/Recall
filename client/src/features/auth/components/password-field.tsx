import { Eye, EyeOff, Lock } from 'lucide-react';
import { type ReactElement, useState } from 'react';

import { AuthField, type AuthFieldProps } from './auth-field';

type PasswordFieldProps = Omit<AuthFieldProps, 'icon' | 'type' | 'trailing'>;

export function PasswordField(props: PasswordFieldProps): ReactElement {
  const [isVisible, setIsVisible] = useState(false);
  const ToggleIcon = isVisible ? EyeOff : Eye;

  return (
    <AuthField
      {...props}
      icon={Lock}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          onClick={() => {
            setIsVisible((wasVisible) => !wasVisible);
          }}
        >
          <ToggleIcon className="size-4" aria-hidden="true" />
        </button>
      }
    />
  );
}
