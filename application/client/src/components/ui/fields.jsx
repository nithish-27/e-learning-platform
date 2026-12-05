// Form controls. They accept what @mantine/form's getInputProps() returns.
import { IconEye, IconEyeOff, IconX } from '@tabler/icons-react';
import { useId, useRef, useState } from 'react';

// Label above, description and error linked to the control.
function Field({ label, description, error, required, id, children }) {
  const note = description ? `${id}-note` : undefined;
  const problem = error ? `${id}-error` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
          {required && (
            <span className="text-error" aria-hidden>
              {' '}
              *
            </span>
          )}
        </label>
      )}
      {description && (
        <p id={note} className="text-muted -mt-1 text-[0.8125rem]">
          {description}
        </p>
      )}
      {children({
        id,
        required,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': [note, problem].filter(Boolean).join(' ') || undefined,
      })}
      {error && (
        <p id={problem} className="text-error text-[0.8125rem] font-medium">
          {error}
        </p>
      )}
    </div>
  );
}

const useFieldId = (id) => {
  const generated = useId();
  return id ?? generated;
};

const control = (base, error, readOnly, extra = '') =>
  `${base} w-full ${error ? `${base}-error` : ''} ${readOnly ? 'bg-base-200' : ''} ${extra}`;

export function TextInput({ label, description, error, required, id, className, ...props }) {
  const fieldId = useFieldId(id);
  return (
    <Field {...{ label, description, error, required }} id={fieldId}>
      {(a11y) => (
        <input
          className={control('input', error, props.readOnly, className)}
          {...a11y}
          {...props}
        />
      )}
    </Field>
  );
}

// Emits a number, or '' when empty, which is what the shared schemas expect.
export function NumberInput({ onChange, value, ...props }) {
  return (
    <TextInput
      type="number"
      inputMode="numeric"
      value={value ?? ''}
      onChange={(event) => {
        const text = event.currentTarget.value;
        onChange?.(text === '' ? '' : Number(text));
      }}
      {...props}
    />
  );
}

export function PasswordInput({ label, description, error, required, id, ...props }) {
  const fieldId = useFieldId(id);
  const [shown, setShown] = useState(false);
  const Icon = shown ? IconEyeOff : IconEye;
  return (
    <Field {...{ label, description, error, required }} id={fieldId}>
      {(a11y) => (
        <div className="relative">
          <input
            className={control('input', error, false, 'pr-11')}
            type={shown ? 'text' : 'password'}
            {...a11y}
            {...props}
          />
          <button
            type="button"
            className="text-muted hover:text-base-content absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-[var(--radius-field)]"
            aria-label="Show password"
            aria-pressed={shown}
            onClick={() => setShown((current) => !current)}
          >
            <Icon size={18} aria-hidden />
          </button>
        </div>
      )}
    </Field>
  );
}

export function Textarea({ label, description, error, required, id, ...props }) {
  const fieldId = useFieldId(id);
  return (
    <Field {...{ label, description, error, required }} id={fieldId}>
      {(a11y) => (
        <textarea
          className={control(
            'textarea',
            error,
            props.readOnly,
            'field-sizing-content max-h-96 leading-relaxed',
          )}
          {...a11y}
          {...props}
        />
      )}
    </Field>
  );
}

// data: [{ value, label, disabled? }]
export function Select({ label, description, error, required, id, data, className, ...props }) {
  const fieldId = useFieldId(id);
  return (
    <Field {...{ label, description, error, required }} id={fieldId}>
      {(a11y) => (
        <select className={control('select', error, false, className)} {...a11y} {...props}>
          {data.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

// A file input that can be cleared. onChange receives the File or null.
export function FileInput({ label, description, error, file, onChange, ...props }) {
  const fieldId = useId();
  const input = useRef(null);
  return (
    <Field {...{ label, description, error }} id={fieldId}>
      {(a11y) => (
        <div className="flex items-center gap-2">
          <input
            ref={input}
            type="file"
            className={`file-input w-full ${error ? 'file-input-error' : ''}`}
            onChange={(event) => onChange(event.currentTarget.files[0] ?? null)}
            {...a11y}
            {...props}
          />
          {file && (
            <button
              type="button"
              className="btn btn-ghost btn-square"
              aria-label="Remove chosen image"
              onClick={() => {
                input.current.value = '';
                onChange(null);
              }}
            >
              <IconX size={18} aria-hidden />
            </button>
          )}
        </div>
      )}
    </Field>
  );
}
