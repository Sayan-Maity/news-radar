import * as Sentry from '@sentry/react';
import { ENV } from '@/core/config/env';

const dsn = ENV.SENTRY_DSN.trim();

if (dsn && !Sentry.isInitialized()) {
  Sentry.init({
    dsn,
    environment: ENV.SENTRY_ENVIRONMENT,
    release: ENV.SENTRY_RELEASE,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration(),
    ],
    tracesSampleRate: 1.0,
    tracePropagationTargets: ['localhost', /^https:\/\/api\.spaceflightnewsapi\.net/],
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}
