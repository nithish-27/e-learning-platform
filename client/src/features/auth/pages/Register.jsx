// SCR-P02. No role field: registration always creates a student.
import { ERROR_CODES, registerSchema } from '@elearn/shared';
import { Anchor, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { FormErrorBanner } from '../../../components/FormErrorBanner.jsx';
import { SubmitButton } from '../../../components/SubmitButton.jsx';
import {
  applyFormError,
  fieldErrors,
  focusFirstError,
  notifySuccess,
} from '../../../lib/errors.js';
import * as api from '../api.js';

export function Component() {
  const navigate = useNavigate();
  const [banner, setBanner] = useState(null);
  const [emailTaken, setEmailTaken] = useState(false);
  const form = useForm({
    initialValues: { name: '', email: '', password: '' },
    validate: (values) => fieldErrors(registerSchema, values),
  });
  const mutation = useMutation({
    mutationFn: api.register,
    onSuccess: ({ data }) => {
      notifySuccess('Account created. Log in to continue.');
      navigate('/login', { state: { email: data.email } });
    },
    onError: (error) => {
      setBanner(applyFormError(form, error));
      if (error.code === ERROR_CODES.EMAIL_TAKEN) {
        setEmailTaken(true);
        setBanner(null);
        form.setFieldError('email', 'An account with this email exists.');
        focusFirstError();
      } else if (!error.details?.length) {
        // Values stay after a server error, except the password (UX-02).
        form.setFieldValue('password', '');
      }
    },
  });

  return (
    <Paper withBorder p="xl">
      <Title order={1} size="h2" mb="md">
        Create account
      </Title>
      <form
        noValidate
        onSubmit={form.onSubmit((values) => {
          setBanner(null);
          setEmailTaken(false);
          mutation.mutate(values);
        }, focusFirstError)}
      >
        <Stack>
          <FormErrorBanner message={banner} />
          <TextInput label="Name" autoComplete="name" required {...form.getInputProps('name')} />
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            required
            {...form.getInputProps('email')}
          />
          {emailTaken && (
            <Anchor component={Link} to="/login" size="sm" underline="always">
              Log in instead
            </Anchor>
          )}
          <PasswordInput
            label="Password"
            description="8 to 128 characters."
            autoComplete="new-password"
            required
            visibilityToggleButtonProps={{ 'aria-label': 'Show password', tabIndex: 0 }}
            {...form.getInputProps('password')}
          />
          <SubmitButton pending={mutation.isPending}>Create account</SubmitButton>
          <Text size="sm" ta="center">
            Have an account?{' '}
            <Anchor component={Link} to="/login" inherit underline="always">
              Log in
            </Anchor>
          </Text>
        </Stack>
      </form>
    </Paper>
  );
}
