// Edit mode of one question: text, 2 to 6 options, exactly one marked correct (IX-26 to IX-28).
import { LIMITS } from '@elearn/shared';
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Radio,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { IconArrowDown, IconArrowUp, IconTrash, IconX } from '@tabler/icons-react';
import { confirmDialog } from '../../../../components/ConfirmDialog.jsx';
import { QuestionCard } from '../../../../components/QuestionCard.jsx';
import { isCompleteQuestion, newOption } from './questionValues.js';

export function QuestionEditor({ form, index, total, locked, onMove }) {
  const path = `questions.${index}`;
  const question = form.values.questions[index];
  const number = index + 1;
  const complete = isCompleteQuestion(question);
  const correct = question.options.find((o) => o.isCorrect)?.key ?? null;
  const optionsError = form.errors[`${path}.options`];

  const markCorrect = (key) => {
    form.setFieldValue(
      `${path}.options`,
      question.options.map((o) => ({ ...o, isCorrect: o.key === key })),
    );
    form.clearFieldError(`${path}.options`);
  };

  const remove = () => {
    const drop = () => form.removeListItem('questions', index);
    const hasText = question.text.trim() || question.options.some((o) => o.text.trim());
    if (!hasText) return drop();
    return confirmDialog({
      title: `Remove question ${number}?`,
      message: 'The question and its options are removed when you save.',
      confirmLabel: 'Remove question',
      danger: true,
      onConfirm: drop,
    });
  };

  return (
    <QuestionCard mode="edit" number={number}>
      <Stack mt="xs">
        <Group justify="space-between">
          <Badge color={complete ? 'teal' : 'yellow'} variant="light" tt="none">
            {complete ? 'Complete' : 'Incomplete'}
          </Badge>
          {!locked && (
            <Group gap="xs">
              <ActionIcon
                variant="default"
                size="lg"
                aria-label={`Move question ${number} up`}
                disabled={index === 0}
                onClick={() => onMove(index, index - 1)}
              >
                <IconArrowUp size={16} aria-hidden />
              </ActionIcon>
              <ActionIcon
                variant="default"
                size="lg"
                aria-label={`Move question ${number} down`}
                disabled={index === total - 1}
                onClick={() => onMove(index, index + 1)}
              >
                <IconArrowDown size={16} aria-hidden />
              </ActionIcon>
              <ActionIcon
                variant="light"
                color="red"
                size="lg"
                aria-label={`Remove question ${number}`}
                onClick={remove}
              >
                <IconTrash size={16} aria-hidden />
              </ActionIcon>
            </Group>
          )}
        </Group>
        <Textarea
          id={`question-${question.key}`}
          label={`Question ${number} text`}
          autosize
          minRows={2}
          readOnly={locked}
          {...form.getInputProps(`${path}.text`)}
        />
        <Radio.Group
          label="Options"
          description="Mark the one correct answer."
          value={correct}
          onChange={markCorrect}
          error={optionsError}
          data-invalid={optionsError ? true : undefined}
          tabIndex={optionsError ? -1 : undefined}
        >
          <Stack gap="xs" mt="xs">
            {question.options.map((option, i) => (
              <Group key={option.key} align="flex-start" wrap="nowrap" gap="xs">
                <Radio
                  value={option.key}
                  aria-label={`Option ${i + 1} of question ${number} is correct`}
                  disabled={locked}
                  mt={8}
                />
                <TextInput
                  aria-label={`Question ${number}, option ${i + 1}`}
                  placeholder={`Option ${i + 1}`}
                  readOnly={locked}
                  style={{ flex: 1 }}
                  {...form.getInputProps(`${path}.options.${i}.text`)}
                />
                {!locked && (
                  <ActionIcon
                    variant="subtle"
                    color="gray"
                    size="lg"
                    aria-label={`Remove option ${i + 1} of question ${number}`}
                    disabled={question.options.length <= LIMITS.MIN_OPTIONS}
                    onClick={() => form.removeListItem(`${path}.options`, i)}
                  >
                    <IconX size={16} aria-hidden />
                  </ActionIcon>
                )}
              </Group>
            ))}
          </Stack>
        </Radio.Group>
        {!locked && (
          <Group>
            <Button
              variant="subtle"
              size="xs"
              disabled={question.options.length >= LIMITS.MAX_OPTIONS}
              onClick={() => form.insertListItem(`${path}.options`, newOption())}
            >
              Add option
            </Button>
            {question.options.length >= LIMITS.MAX_OPTIONS && (
              <Text size="xs" c="dimmed">
                Up to {LIMITS.MAX_OPTIONS} options.
              </Text>
            )}
          </Group>
        )}
      </Stack>
    </QuestionCard>
  );
}
