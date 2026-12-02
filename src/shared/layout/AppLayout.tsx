import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const AppLayout = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const syncFromStorage = useAuthStore((s) => s.syncFromStorage);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const handleStorage = () => {
      syncFromStorage();
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [syncFromStorage]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#fffefa] text-[#1f1f1f] dark:bg-[#141312] dark:text-[#f4f1ea] transition-colors duration-200">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        userEmail={user?.email}
        userRole={user?.role || 'Editor'}
      />

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Header onToggleMenu={() => setSidebarOpen((prev) => !prev)} />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-6 bg-[#fffefa] dark:bg-[#141312]"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};
