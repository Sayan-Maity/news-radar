import * as Sentry from '@sentry/react';
import { ENV } from '@/core/config/env';
import type { User } from '@/shared/types';

let sentryInitialized = false;

export const isSentryConfigured = (): boolean => Boolean(ENV.SENTRY_DSN.trim());

export const initSentry = (): void => {
  if (sentryInitialized || !isSentryConfigured()) {
    return;
  }

  Sentry.init({
    dsn: ENV.SENTRY_DSN.trim(),
    environment: ENV.SENTRY_ENVIRONMENT,
    release: ENV.SENTRY_RELEASE,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
  });

  sentryInitialized = true;
};

export const syncSentryUser = (user: User | null): void => {
  if (!isSentryConfigured()) return;

  if (!user) {
    Sentry.setUser(null);
    return;
  }

  Sentry.setUser({
    id: user.id || user.email,
    email: user.email,
    username: user.name || user.email,
  });
};

export const captureAppException = (
  error: unknown,
  context?: Record<string, unknown>
): string | undefined => {
  const err = error instanceof Error ? error : new Error(String(error));

  if (!isSentryConfigured()) {
    console.warn('[Sentry disabled: VITE_SENTRY_DSN not set]', err, context);
    return undefined;
  }

  return Sentry.captureException(err, {
    extra: context,
  });
};

export const captureTelemetryMessage = (
  message: string,
  level: Sentry.SeverityLevel = 'info',
  context?: Record<string, unknown>
): string | undefined => {
  if (!isSentryConfigured()) {
    console.info('[Sentry message skipped: VITE_SENTRY_DSN not set]', message, context);
    return undefined;
  }

  return Sentry.captureMessage(message, {
    level,
    extra: context,
  });
};
