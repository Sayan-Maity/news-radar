export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com',
  SOCKET_URL: import.meta.env.VITE_SOCKET_URL || 'https://hiring-dev.internal.kloudspot.com',
  APP_NAME: 'NewsRadar',
  TOKEN_KEY: 'cms_token',
  USER_KEY: 'cms_user',
  SITE_KEY: 'cms_site_id',
  SENTRY_DSN: import.meta.env.VITE_SENTRY_DSN || '',
  SENTRY_ENVIRONMENT: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE || 'development',
  SENTRY_RELEASE: import.meta.env.VITE_SENTRY_RELEASE || 'newsradar@1.0.0',
  DEMO_CREDENTIALS: {
    email: 'admin@newsrader.com',
    password: 'newsradar@100',
    name: 'Aarav Mehta',
    role: 'Editor',
  },
} as const;
