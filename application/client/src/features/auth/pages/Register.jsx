// SCR-P02. No role field: registration always creates a student.
import { ERROR_CODES, registerSchema } from '@elearn/shared';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { FormErrorBanner } from '../../../components/FormErrorBanner.jsx';
import { SubmitButton } from '../../../components/SubmitButton.jsx';
import { PasswordInput, TextInput } from '../../../components/ui/fields.jsx';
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
    <div className="surface shadow-raised p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-[-0.02em]">Create account</h1>
      <p className="text-muted mt-1 mb-6 text-sm">Students register here to browse and enroll.</p>
      <form
        noValidate
        onSubmit={form.onSubmit((values) => {
          setBanner(null);
          setEmailTaken(false);
          mutation.mutate(values);
        }, focusFirstError)}
      >
        <div className="flex flex-col gap-4">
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
            <Link to="/login" className="link link-primary self-start text-sm">
              Log in instead
            </Link>
          )}
          <PasswordInput
            label="Password"
            description="8 to 128 characters."
            autoComplete="new-password"
            required
            {...form.getInputProps('password')}
          />
          <SubmitButton pending={mutation.isPending} className="mt-2">
            Create account
          </SubmitButton>
          <p className="text-center text-sm">
            Have an account?{' '}
            <Link to="/login" className="link link-primary font-semibold">
              Log in
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
