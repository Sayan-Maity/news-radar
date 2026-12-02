import { useEffect } from 'react';
import { createBrowserRouter, Navigate, useRouteError } from 'react-router-dom';
import { ProtectedLayout, PublicLayout } from './guards';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { NewsDashboardPage } from '@/modules/news/pages/NewsDashboardPage';
import { NewsDetailPage } from '@/modules/news/pages/NewsDetailPage';
import { SavedArticlesPage } from '@/modules/news/pages/SavedArticlesPage';
import { NewsAnalyticsPage } from '@/modules/analytics/pages/NewsAnalyticsPage';
import { SettingsPage } from '@/modules/settings/pages/SettingsPage';
import { ProfilePage } from '@/modules/profile/pages/ProfilePage';
import { captureAppException } from '@/core/monitoring/sentry';
import { Button } from '@/shared/components/Button';

const RouteErrorFallback = () => {
  const error = useRouteError() as { statusText?: string; message?: string } | undefined;

  useEffect(() => {
    if (error) {
      captureAppException(error, { source: 'RouteErrorFallback' });
    }
  }, [error]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#da4933] mb-2">
        Navigation Error
      </p>
      <h1 className="font-serif text-3xl font-bold mb-2">Page Could Not Load</h1>
      <p className="text-sm text-[#5c5a55] dark:text-[#aba59b] max-w-md mb-6">
        {error?.statusText || error?.message || 'Something went wrong while rendering this route.'}
      </p>
      <Button onClick={() => window.location.assign('/dashboard')} size="sm">
        Return to Headline News
      </Button>
    </div>
  );
};

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorFallback />,
    children: [
      {
        element: <PublicLayout />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
      {
        element: <ProtectedLayout />,
        children: [
          { path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <NewsDashboardPage /> },
          { path: '/news/:id', element: <NewsDetailPage /> },
          { path: '/saved', element: <SavedArticlesPage /> },
          { path: '/analytics', element: <NewsAnalyticsPage /> },
          { path: '/settings', element: <SettingsPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
      {
        path: '*',
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
]);
