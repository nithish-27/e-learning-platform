// Course is chosen on create only; duration is read-only once there are attempts.
import { LIMITS, testCreateSchema, testUpdateSchema } from '@elearn/shared';
import { Button, Group, NativeSelect, NumberInput, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { FormErrorBanner } from '../../../../components/FormErrorBanner.jsx';
import { SubmitButton } from '../../../../components/SubmitButton.jsx';
import { applyFormError, fieldErrors, focusFirstError } from '../../../../lib/errors.js';

export function TestForm({ test, courses, onSubmit, submitLabel, cancelTo, children }) {
  const [banner, setBanner] = useState(null);
  const form = useForm({
    initialValues: test
      ? { title: test.title, durationMinutes: test.durationMinutes }
      : { courseId: '', title: '', durationMinutes: '' },
    validate: (values) => fieldErrors(test ? testUpdateSchema : testCreateSchema, values),
  });
  const mutation = useMutation({
    // A locked duration is not sent.
    mutationFn: ({ durationMinutes, ...values }) =>
      onSubmit(test?.hasAttempts ? values : { ...values, durationMinutes }),
    onSuccess: () => form.resetDirty(),
    onError: (error) => setBanner(applyFormError(form, error)),
  });

  return (
    <form
      noValidate
      onSubmit={form.onSubmit((values) => {
        setBanner(null);
        mutation.mutate(values);
      }, focusFirstError)}
    >
      <Stack maw={560}>
        <FormErrorBanner message={banner} />
        {test ? (
          <TextInput label="Course" value={test.courseTitle} readOnly variant="filled" />
        ) : (
          <NativeSelect
            label="Course"
            required
            data={[
              { value: '', label: 'Choose a course', disabled: true },
              ...courses.map((c) => ({
                value: c.id,
                label: c.status === 'enabled' ? c.title : `${c.title} (disabled)`,
              })),
            ]}
            {...form.getInputProps('courseId')}
          />
        )}
        <TextInput
          label="Title"
          description="3 to 120 characters."
          required
          {...form.getInputProps('title')}
        />
        <NumberInput
          label="Duration in minutes"
          description={
            test?.hasAttempts
              ? 'Locked: students have already started this test.'
              : `1 to ${LIMITS.MAX_DURATION_MINUTES}.`
          }
          required
          hideControls
          readOnly={test?.hasAttempts}
          variant={test?.hasAttempts ? 'filled' : 'default'}
          {...form.getInputProps('durationMinutes')}
        />
        <Group>
          <SubmitButton pending={mutation.isPending} disabled={Boolean(test) && !form.isDirty()}>
            {submitLabel}
          </SubmitButton>
          {cancelTo && (
            <Button variant="default" component={Link} to={cancelTo}>
              Cancel
            </Button>
          )}
          {children}
        </Group>
      </Stack>
    </form>
  );
}
