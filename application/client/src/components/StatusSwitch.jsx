// Changes only after the server agrees: the value is controlled by data, not by the click.
import { Spinner } from './ui/feedback.jsx';

export function StatusSwitch({ checked, onLabel, offLabel, name, pending, disabled, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          role="switch"
          className="toggle toggle-sm checked:text-primary"
          checked={checked}
          disabled={pending || disabled}
          aria-label={`${checked ? onLabel : offLabel}: ${name}`}
          onChange={(event) => onChange(event.currentTarget.checked)}
        />
        <span>{checked ? onLabel : offLabel}</span>
      </label>
      {pending && <Spinner label="Saving" size="loading-xs" />}
    </div>
  );
}
