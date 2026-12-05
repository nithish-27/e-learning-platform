// One option, either selectable (answer) or marked with icon and text (review).
import { IconCheck, IconCircle, IconX } from '@tabler/icons-react';

const row = 'rounded-field flex w-full items-center gap-3 border px-4 py-3';

export function SelectableOption({ name, option, checked, disabled, onSelect }) {
  return (
    <label
      className={`${row} border-base-300 bg-base-100 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-primary transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${disabled ? 'opacity-60' : 'hover:border-primary/50 cursor-pointer'}`}
    >
      <input
        type="radio"
        className="radio radio-sm radio-primary shrink-0"
        name={name}
        value={option.id}
        checked={checked}
        disabled={disabled}
        onChange={() => onSelect(option.id)}
      />
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{option.text}</span>
    </label>
  );
}

const REVIEW = {
  correct: ['border-success/50 bg-success/8', 'text-success'],
  wrong: ['border-error/50 bg-error/8', 'text-error'],
  other: ['border-base-300 bg-base-100', 'text-muted'],
};

export function ReviewOption({ option, selected }) {
  const { isCorrect } = option;
  const Icon = isCorrect ? IconCheck : selected ? IconX : IconCircle;
  const [box, ink] = REVIEW[isCorrect ? 'correct' : selected ? 'wrong' : 'other'];
  const marks = [selected && 'Your answer', isCorrect && 'Correct answer'].filter(Boolean);
  return (
    <div className={`${row} ${box}`}>
      <Icon size={18} className={`shrink-0 ${ink}`} aria-hidden />
      {/* The marks drop below the text when the row is narrow. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="min-w-0 flex-[1_1_8rem] [overflow-wrap:anywhere]">{option.text}</span>
        {marks.length > 0 && (
          <span className={`ml-auto text-[0.8125rem] font-semibold ${ink}`}>
            {marks.join(', ')}
          </span>
        )}
      </div>
    </div>
  );
}
