// SCR-P01. The logged-out-only guard performs the redirect after success.
import { loginSchema } from '@elearn/shared';
import { Anchor, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { FormErrorBanner } from '../../../components/FormErrorBanner.jsx';
import { SubmitButton } from '../../../components/SubmitButton.jsx';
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
    <Paper withBorder p="xl">
      <Title order={1} size="h2" mb="md">
        Log in
      </Title>
      <form
        noValidate
        onSubmit={form.onSubmit((values) => {
          setBanner(null);
          mutation.mutate(values);
        }, focusFirstError)}
      >
        <Stack>
          {state?.reason === 'ended' && !banner && (
            <FormErrorBanner color="yellow" message="Your session ended. Please log in again." />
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
            visibilityToggleButtonProps={{ 'aria-label': 'Show password', tabIndex: 0 }}
            {...form.getInputProps('password')}
          />
          <SubmitButton pending={mutation.isPending}>Log in</SubmitButton>
          <Text size="sm" ta="center">
            New here?{' '}
            <Anchor component={Link} to="/register" inherit underline="always">
              Create an account
            </Anchor>
          </Text>
        </Stack>
      </form>
    </Paper>
  );
}
