// Product mark and name.
import { IconSchool } from '@tabler/icons-react';

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <span className="bg-primary text-primary-content rounded-selector grid size-8 place-items-center ring-1 ring-white/30">
        <IconSchool size={19} aria-hidden />
      </span>
      E-Learning
    </span>
  );
}
