// One card, three modes. Answer mode receives options without any correctness data.
import { Group, Paper, Radio, Stack, Text, Title } from '@mantine/core';
import { ReviewOption, SelectableOption } from './AnswerOption.jsx';

const wrap = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };

export function QuestionCard({ mode, number, question, selectedId, onSelect, disabled, children }) {
  const heading = (
    <Title order={2} size="h5">
      Question {number}
    </Title>
  );
  // Edit mode: the builder supplies the fields.
  if (mode === 'edit') {
    return (
      <Paper withBorder p="md">
        {heading}
        {children}
      </Paper>
    );
  }
  return (
    <Paper withBorder p="md">
      <Group justify="space-between" mb="xs">
        {heading}
        {mode === 'review' && !question.selectedOptionId && (
          <Text size="sm" fw={600} c="dimmed">
            Not answered
          </Text>
        )}
      </Group>
      <Text mb="md" style={wrap}>
        {question.text}
      </Text>
      {mode === 'answer' ? (
        <Radio.Group
          value={selectedId ?? null}
          onChange={onSelect}
          aria-label={`Question ${number}: ${question.text}`}
        >
          <Stack gap="xs">
            {question.options.map((option) => (
              <SelectableOption key={option.id} option={option} disabled={disabled} />
            ))}
          </Stack>
        </Radio.Group>
      ) : (
        <Stack gap="xs">
          {question.options.map((option) => (
            <ReviewOption
              key={option.id}
              option={option}
              selected={option.id === question.selectedOptionId}
            />
          ))}
        </Stack>
      )}
    </Paper>
  );
}
