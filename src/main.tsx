// Import Sentry instrumentation first so startup errors are captured
import './instrument';
import * as Sentry from '@sentry/react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/core/api/queryClient';
import { syncSentryUser } from '@/core/monitoring/sentry';
import { useAuthStore } from '@/store';
import App from './App';
import './index.css';

syncSentryUser(useAuthStore.getState().user);

const container = document.getElementById('root') as HTMLElement;

const root = createRoot(container, {
  onUncaughtError: Sentry.reactErrorHandler((error, errorInfo) => {
    console.warn('Uncaught React error:', error, errorInfo.componentStack);
  }),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
});

root.render(
  <Sentry.ErrorBoundary
    fallback={({ error, eventId, resetError }) => (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#fffefa] dark:bg-[#141312] px-4 text-[#1f1f1f] dark:text-[#f4f1ea]">
        <div className="max-w-md w-full border border-[#d4cfc5] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#da4933]">
            Edition Notice
          </p>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm text-[#5c5a55] dark:text-[#aba59b]">
            {error instanceof Error ? error.message : 'An unexpected rendering error occurred.'}
          </p>
          {eventId && (
            <p className="mt-3 border border-[#e4e0d8] dark:border-[#2e2c28] bg-[#fffefa] dark:bg-[#141312] px-3 py-1.5 font-mono text-[11px] text-[#1f1f1f] dark:text-[#f4f1ea]">
              Reference ID: {eventId}
            </p>
          )}
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetError}
              className="bg-[#1f1f1f] dark:bg-[#f4f1ea] hover:bg-[#da4933] dark:hover:bg-[#da4933] px-4 py-2 text-xs font-semibold text-white dark:text-[#141312] dark:hover:text-white transition-colors"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.assign('/dashboard')}
              className="border border-[#d4cfc5] dark:border-[#3f3c36] bg-white dark:bg-[#1c1b19] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#1f1f1f] dark:text-[#f4f1ea] transition-colors"
            >
              Back to Headlines
            </button>
          </div>
        </div>
      </div>
    )}
  >
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </Sentry.ErrorBoundary>
);
