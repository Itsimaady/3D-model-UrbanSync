/**
 * Standalone host for the 3D twin. Everything under src/ except this file is
 * the twin exactly as it runs inside the Urban Sync web app. To merge it into
 * another React app, copy src/ (minus this file) and mount <TwinPage /> on a
 * route; see README.md.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { NetworkError } from './api/client';
import TwinPage from './pages/TwinPage';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retry only when the server could not be reached.
      retry: (failures, error) => error instanceof NetworkError && failures < 2,
      networkMode: 'always',
    },
  },
});

const router = createBrowserRouter(
  [
    { path: '/', element: <TwinPage /> },
    { path: '/twin', element: <TwinPage /> },
    // "Open record" links point at the console's record pages, which this
    // standalone build does not have. Send them back to the twin.
    { path: '*', element: <Navigate to="/" replace /> },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || undefined },
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
