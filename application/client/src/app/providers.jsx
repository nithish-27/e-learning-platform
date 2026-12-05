import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { DialogHost } from '../components/ConfirmDialog.jsx';
import { AuthProvider } from '../features/auth/AuthProvider.jsx';
import { createQueryClient } from '../lib/queryClient.js';

export function Providers({ children }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
      <DialogHost />
      {/* Bottom toasts covered the sticky save bar; top right covered Logout. */}
      <Toaster position="top-center" richColors closeButton />
    </MotionConfig>
  );
}
