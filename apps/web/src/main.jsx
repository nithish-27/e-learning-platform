import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './app/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Providers } from './app/providers.jsx';
import { routes } from './app/router.jsx';

const start = async () => {
  // Until the backend modules exist, `--mode mock` answers /api/v1 in the browser.
  if (import.meta.env.MODE === 'mock') {
    const { startMockApi } = await import('./test/mockBrowser.js');
    await startMockApi();
  }
  const router = createBrowserRouter(routes);
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  );
};

start();
