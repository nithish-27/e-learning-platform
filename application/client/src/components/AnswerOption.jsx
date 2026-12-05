// One option, either selectable (answer) or marked with icon and text (review).
import { Group, Radio, Text } from '@mantine/core';
import { IconCheck, IconCircle, IconX } from '@tabler/icons-react';
import classes from './AnswerOption.module.css';

export function SelectableOption({ option, disabled }) {
  return (
    <Radio.Card value={option.id} disabled={disabled} className={classes.option}>
      <Group wrap="nowrap" gap="sm">
        <Radio.Indicator />
        <Text className={classes.text}>{option.text}</Text>
      </Group>
    </Radio.Card>
  );
}

export function ReviewOption({ option, selected }) {
  const { isCorrect } = option;
  const Icon = isCorrect ? IconCheck : selected ? IconX : IconCircle;
  const state = isCorrect ? 'correct' : selected ? 'wrong' : undefined;
  const marks = [selected && 'Your answer', isCorrect && 'Correct answer'].filter(Boolean);
  return (
    <Group wrap="nowrap" gap="sm" className={classes.option} data-state={state}>
      <Icon size={18} aria-hidden style={{ flexShrink: 0 }} />
      {/* The marks drop below the text when the row is narrow. */}
      <div className={classes.review}>
        <Text className={classes.text}>{option.text}</Text>
        {marks.length > 0 && (
          <Text size="sm" fw={600} className={classes.marks}>
            {marks.join(', ')}
          </Text>
        )}
      </div>
    </Group>
  );
}
