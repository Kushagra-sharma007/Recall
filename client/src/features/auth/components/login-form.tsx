import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement, SubmitEvent } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';

import { useLogin } from '../hooks/use-auth-mutations';
import { loginFormSchema } from '../schemas';
import type { LoginRequest } from '../types';
import { EmailField } from './email-field';
import { FormAlert } from './form-alert';
import { PasswordField } from './password-field';

export function LoginForm(): ReactElement {
  const loginMutation = useLogin();
  const form = useForm<LoginRequest>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = form.formState;
  const submit = form.handleSubmit((values) => {
    loginMutation.mutate(values);
  });
  function handleFormSubmit(event: SubmitEvent<HTMLFormElement>): void {
    void submit(event);
  }

  return (
    <form noValidate className="grid gap-4" onSubmit={handleFormSubmit}>
      <EmailField error={errors.email?.message} {...form.register('email')} />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        error={errors.password?.message}
        {...form.register('password')}
      />
      {loginMutation.error !== null && <FormAlert message={loginMutation.error.message} />}
      <Button type="submit" size="lg" className="h-10 w-full" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Logging in…' : 'Log in'}
      </Button>
    </form>
  );
}
