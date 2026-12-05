// SCR-P01. The logged-out-only guard performs the redirect after success.
import { loginSchema } from '@elearn/shared';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { FormErrorBanner } from '../../../components/FormErrorBanner.jsx';
import { SubmitButton } from '../../../components/SubmitButton.jsx';
import { PasswordInput, TextInput } from '../../../components/ui/fields.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { applyFormError, fieldErrors, focusFirstError } from '../../../lib/errors.js';

export function Component() {
  const { login } = useAuth();
  const { state } = useLocation();
  const [banner, setBanner] = useState(null);
  const form = useForm({
    initialValues: { email: state?.email ?? '', password: '' },
    validate: (values) => fieldErrors(loginSchema, values),
  });
  const mutation = useMutation({
    mutationFn: login,
    onError: (error) => {
      setBanner(applyFormError(form, error));
      form.setFieldValue('password', '');
    },
  });

  return (
    <div className="surface shadow-raised p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-[-0.02em]">Log in</h1>
      <p className="text-muted mt-1 mb-6 text-sm">Welcome back. Enter your details to continue.</p>
      <form
        noValidate
        onSubmit={form.onSubmit((values) => {
          setBanner(null);
          mutation.mutate(values);
        }, focusFirstError)}
      >
        <div className="flex flex-col gap-4">
          {state?.reason === 'ended' && !banner && (
            <FormErrorBanner tone="warning" message="Your session ended. Please log in again." />
          )}
          <FormErrorBanner message={banner} />
          <TextInput
            label="Email"
            type="email"
            autoComplete="username"
            required
            {...form.getInputProps('email')}
          />
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            required
            {...form.getInputProps('password')}
          />
          <SubmitButton pending={mutation.isPending} className="mt-2">
            Log in
          </SubmitButton>
          <p className="text-center text-sm">
            New here?{' '}
            <Link to="/register" className="link link-primary font-semibold">
              Create an account
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
