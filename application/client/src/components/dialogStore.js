// Open confirmations. DialogHost renders them.
// A stack, so callers anywhere (hooks included) can open one without a context.
let dialogs = [];
let nextId = 0;
const listeners = new Set();
const set = (next) => {
  dialogs = next;
  listeners.forEach((listener) => listener());
};
export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const closeDialog = (dialog) => {
  if (!dialogs.includes(dialog)) return;
  set(dialogs.filter((other) => other !== dialog));
  dialog.onClose?.();
};

export const confirmDialog = (options) => set([...dialogs, { ...options, id: ++nextId }]);
export const closeAllDialogs = () => [...dialogs].forEach(closeDialog);

export const readDialogs = () => dialogs;
export const resetDialogs = () => set([]);
