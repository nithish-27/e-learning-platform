// Create and edit modes. The page supplies the request as onSubmit(values, file).
import { COURSE_STATUS, courseSchema } from '@elearn/shared';
import { Button, Group, NativeSelect, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { confirmDialog } from '../../../components/ConfirmDialog.jsx';
import { FormErrorBanner } from '../../../components/FormErrorBanner.jsx';
import { SubmitButton } from '../../../components/SubmitButton.jsx';
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js';
import { applyFormError, fieldErrors, focusFirstError } from '../../../lib/errors.js';
import { DISABLE_EFFECT } from '../useCourseActions.js';
import { ImageUpload } from './ImageUpload.jsx';

const EMPTY = { title: '', description: '', status: COURSE_STATUS.DISABLED };

export function CourseForm({ course, onSubmit, onError, cancelTo }) {
  const initialValues = course
    ? { title: course.title, description: course.description, status: course.status }
    : EMPTY;
  const [file, setFile] = useState(null);
  const [banner, setBanner] = useState(null);
  const form = useForm({ initialValues, validate: (v) => fieldErrors(courseSchema, v) });
  const dirty = form.isDirty() || Boolean(file);
  const { allowLeave } = useUnsavedChanges(dirty);

  const mutation = useMutation({
    mutationFn: (values) => onSubmit(values, file, allowLeave),
    onError: (error) => {
      setBanner(applyFormError(form, error));
      onError?.(error, allowLeave);
    },
  });

  const submit = form.onSubmit((values) => {
    setBanner(null);
    const disabling =
      course?.status === COURSE_STATUS.ENABLED && values.status === COURSE_STATUS.DISABLED;
    if (!disabling) return mutation.mutate(values);
    return confirmDialog({
      title: `Disable "${course.title}"?`,
      message: DISABLE_EFFECT,
      confirmLabel: 'Disable course',
      onConfirm: () => mutation.mutate(values),
    });
  }, focusFirstError);

  return (
    <form noValidate onSubmit={submit}>
      <Stack maw={640}>
        <FormErrorBanner message={banner} />
        <TextInput
          label="Title"
          description="3 to 120 characters."
          required
          {...form.getInputProps('title')}
        />
        <div>
          <Textarea
            label="Description"
            required
            autosize
            minRows={5}
            maxRows={16}
            {...form.getInputProps('description')}
          />
          <Text size="xs" c="dimmed" ta="right">
            {form.values.description.length} / 5000
          </Text>
        </div>
        <NativeSelect
          label="Status"
          description="Students see enabled courses only."
          data={[
            { value: COURSE_STATUS.DISABLED, label: 'Disabled' },
            { value: COURSE_STATUS.ENABLED, label: 'Enabled' },
          ]}
          {...form.getInputProps('status')}
        />
        <ImageUpload
          file={file}
          onChange={setFile}
          currentUrl={course?.thumbnailUrl}
          title={course?.title}
        />
        <Group>
          <SubmitButton pending={mutation.isPending} disabled={Boolean(course) && !dirty}>
            Save
          </SubmitButton>
          <Button variant="default" component={Link} to={cancelTo}>
            Cancel
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
