// Edit mode of one question: text, 2 to 6 options, exactly one marked correct (IX-26 to IX-28).
import { Button } from '../../../../components/ui/Button.jsx';
import { Textarea } from '../../../../components/ui/fields.jsx';
import { Badge } from '../../../../components/ui/feedback.jsx';
import { LIMITS } from '@elearn/shared';
import { IconArrowDown, IconArrowUp, IconTrash, IconX } from '@tabler/icons-react';
import { confirmDialog } from '../../../../components/dialogStore.js';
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

  const icon = (label, Icon, disabled, onClick, variant = 'secondary') => (
    <Button
      variant={variant}
      size="sm"
      square
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon size={16} aria-hidden />
    </Button>
  );
  return (
    <QuestionCard mode="edit" number={number}>
      <div className="mt-3 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone={complete ? 'success' : 'warning'}>
            {complete ? 'Complete' : 'Incomplete'}
          </Badge>
          {!locked && (
            <div className="flex gap-2">
              {icon(`Move question ${number} up`, IconArrowUp, index === 0, () =>
                onMove(index, index - 1),
              )}
              {icon(`Move question ${number} down`, IconArrowDown, index === total - 1, () =>
                onMove(index, index + 1),
              )}
              {icon(`Remove question ${number}`, IconTrash, false, remove, 'danger-soft')}
            </div>
          )}
        </div>
        <Textarea
          id={`question-${question.key}`}
          label={`Question ${number} text`}
          rows={2}
          readOnly={locked}
          {...form.getInputProps(`${path}.text`)}
        />
        <fieldset
          data-invalid={optionsError ? true : undefined}
          tabIndex={optionsError ? -1 : undefined}
        >
          <legend className="text-sm font-semibold">Options</legend>
          <p className="text-muted text-[0.8125rem]">Mark the one correct answer.</p>
          <div className="mt-2 flex flex-col gap-2">
            {question.options.map((option, i) => {
              const field = form.getInputProps(`${path}.options.${i}.text`);
              return (
                <div key={option.key} className="flex items-start gap-2">
                  <input
                    type="radio"
                    className="radio radio-sm radio-success mt-2.5 shrink-0"
                    name={`correct-${question.key}`}
                    aria-label={`Option ${i + 1} of question ${number} is correct`}
                    disabled={locked}
                    checked={correct === option.key}
                    onChange={() => markCorrect(option.key)}
                  />
                  <div className="min-w-0 flex-1">
                    <input
                      className={`input w-full ${field.error ? 'input-error' : ''} ${locked ? 'bg-base-200' : ''}`}
                      aria-label={`Question ${number}, option ${i + 1}`}
                      aria-invalid={field.error ? true : undefined}
                      placeholder={`Option ${i + 1}`}
                      readOnly={locked}
                      value={field.value}
                      onChange={field.onChange}
                      onFocus={field.onFocus}
                      onBlur={field.onBlur}
                    />
                    {field.error && (
                      <p className="text-error mt-1 text-[0.8125rem] font-medium">{field.error}</p>
                    )}
                  </div>
                  {!locked &&
                    icon(
                      `Remove option ${i + 1} of question ${number}`,
                      IconX,
                      question.options.length <= LIMITS.MIN_OPTIONS,
                      () => form.removeListItem(`${path}.options`, i),
                      'ghost',
                    )}
                </div>
              );
            })}
          </div>
          {optionsError && (
            <p className="text-error mt-2 text-[0.8125rem] font-medium">{optionsError}</p>
          )}
        </fieldset>
        {!locked && (
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              disabled={question.options.length >= LIMITS.MAX_OPTIONS}
              onClick={() => form.insertListItem(`${path}.options`, newOption())}
            >
              Add option
            </Button>
            {question.options.length >= LIMITS.MAX_OPTIONS && (
              <p className="text-muted text-xs">Up to {LIMITS.MAX_OPTIONS} options.</p>
            )}
          </div>
        )}
      </div>
    </QuestionCard>
  );
}
