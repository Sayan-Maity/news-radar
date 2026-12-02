import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { AppLayout } from '@/shared/layout/AppLayout';

export const ProtectedLayout = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <AppLayout />;
};

export const PublicLayout = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};
