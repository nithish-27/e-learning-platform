// Warns before navigation, reload or logout drops work.
import { useBeforeUnload, useBlocker } from 'react-router';
import { useCallback, useEffect, useRef } from 'react';
import { confirmDialog } from '../components/ConfirmDialog.jsx';

const dirtyPages = new Set();
export const hasUnsavedChanges = () => dirtyPages.size > 0;

export function useUnsavedChanges(
  dirty,
  {
    title = 'Leave without saving?',
    message = 'Your changes on this page will be lost.',
    confirmLabel = 'Leave page',
  } = {},
) {
  // Set by allowLeave() just before an intended navigation such as "saved, go to detail".
  const allowed = useRef(false);

  useEffect(() => {
    if (!dirty) return undefined;
    const token = {};
    dirtyPages.add(token);
    return () => dirtyPages.delete(token);
  }, [dirty]);

  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    // Session loss and logout must always reach the login page.
    if (nextLocation.pathname === '/login') return false;
    return dirty && !allowed.current && currentLocation.pathname !== nextLocation.pathname;
  });

  useBeforeUnload(
    useCallback(
      (event) => {
        if (dirty && !allowed.current) event.preventDefault();
      },
      [dirty],
    ),
  );

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    confirmDialog({
      title,
      message,
      confirmLabel,
      danger: true,
      onConfirm: () => blocker.proceed(),
      onClose: () => blocker.state === 'blocked' && blocker.reset(),
    });
  }, [blocker, title, message, confirmLabel]);

  return {
    allowLeave: () => {
      allowed.current = true;
    },
  };
}
