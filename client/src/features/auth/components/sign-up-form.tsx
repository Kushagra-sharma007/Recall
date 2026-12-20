import { zodResolver } from '@hookform/resolvers/zod';
import { User } from 'lucide-react';
import type { ReactElement, SubmitEvent } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { PASSWORD_MIN_LENGTH } from '@/constants/auth';

import { useRegister } from '../hooks/use-auth-mutations';
import { signUpFormSchema } from '../schemas';
import type { RegisterRequest } from '../types';
import { AuthField } from './auth-field';
import { EmailField } from './email-field';
import { FormAlert } from './form-alert';
import { PasswordField } from './password-field';

export function SignUpForm(): ReactElement {
  const registerMutation = useRegister();
  const form = useForm<RegisterRequest>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const { errors } = form.formState;
  const submit = form.handleSubmit((values) => {
    registerMutation.mutate(values);
  });
  function handleFormSubmit(event: SubmitEvent<HTMLFormElement>): void {
    void submit(event);
  }

  return (
    <form noValidate className="grid gap-4" onSubmit={handleFormSubmit}>
      <AuthField
        label="Name"
        icon={User}
        autoComplete="name"
        placeholder="Your name"
        error={errors.name?.message}
        {...form.register('name')}
      />
      <EmailField error={errors.email?.message} {...form.register('email')} />
      <PasswordField
        label="Password"
        autoComplete="new-password"
        placeholder="Create a password"
        hint={`At least ${PASSWORD_MIN_LENGTH} characters`}
        error={errors.password?.message}
        {...form.register('password')}
      />
      {registerMutation.error !== null && <FormAlert message={registerMutation.error.message} />}
      <Button type="submit" size="lg" className="h-10 w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  );
}
