import { QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import { App } from './App';
import './index.css';
import { queryClient } from './lib/queryClient';
import { useTheme } from './lib/prefs';

function Themed() {
  const [theme] = useTheme();
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <Toaster
      position="top-center"
      theme={dark ? 'dark' : 'light'}
      offset={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
      mobileOffset={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
      toastOptions={{ className: '!rounded-2xl !font-sans !shadow-lg' }}
    />
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Themed />
    </QueryClientProvider>
  </StrictMode>,
);
