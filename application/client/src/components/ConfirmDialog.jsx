// Every confirmation: states the consequence and focuses Cancel first. Opened by dialogStore.
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { closeDialog as close, readDialogs, resetDialogs, subscribe } from './dialogStore.js';
import { Button } from './ui/Button.jsx';

function Confirm({ dialog }) {
  const cancel = useRef(null);
  const { title, message, confirmLabel, danger = false, onConfirm } = dialog;
  return (
    <Dialog.Root open onOpenChange={(open) => !open && close(dialog)}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            className="bg-neutral/40 fixed inset-0 z-40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        </Dialog.Overlay>
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
          <Dialog.Content
            asChild
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              cancel.current?.focus();
            }}
          >
            <motion.div
              className="surface shadow-raised pointer-events-auto max-h-full w-full max-w-md overflow-y-auto p-6"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
            >
              <Dialog.Title className="text-lg font-bold tracking-tight [overflow-wrap:anywhere]">
                {title}
              </Dialog.Title>
              <Dialog.Description className="text-muted mt-2 text-sm leading-relaxed">
                {message}
              </Dialog.Description>
              <div className="mt-6 flex flex-wrap justify-end gap-2">
                <Button ref={cancel} variant="secondary" onClick={() => close(dialog)}>
                  Cancel
                </Button>
                <Button
                  variant={danger ? 'danger' : 'primary'}
                  onClick={() => {
                    onConfirm?.();
                    close(dialog);
                  }}
                >
                  {confirmLabel}
                </Button>
              </div>
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function DialogHost() {
  const open = useSyncExternalStore(subscribe, readDialogs);
  // Dialogs belong to this app instance.
  useEffect(() => resetDialogs, []);
  return open.map((dialog) => <Confirm key={dialog.id} dialog={dialog} />);
}
