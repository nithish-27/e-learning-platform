// Changes only after the server agrees: the value is controlled by data, not by the click.
import { Group, Loader, Switch } from '@mantine/core';

export function StatusSwitch({ checked, onLabel, offLabel, name, pending, disabled, onChange }) {
  return (
    <Group gap="xs" wrap="nowrap">
      <Switch
        checked={checked}
        disabled={pending || disabled}
        label={checked ? onLabel : offLabel}
        aria-label={`${checked ? onLabel : offLabel}: ${name}`}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      {pending && <Loader size="xs" aria-label="Saving" />}
    </Group>
  );
}
