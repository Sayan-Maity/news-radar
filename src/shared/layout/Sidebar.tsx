import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  LogOut,
  Newspaper,
  Settings,
  User,
  X,
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { NEWS_SOURCES } from '@/modules/news/api/newsApi';
import { useNewsroomStore } from '@/store';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  onLogout?: () => void;
  userEmail?: string;
  userRole?: string;
}

export const Sidebar = ({
  isOpen,
  onClose,
  onLogout,
  userEmail = 'admin@newsrader.com',
  userRole = 'Editor',
}: SidebarProps) => {
  const location = useLocation();
  const savedCount = useNewsroomStore((s) => s.savedArticles.length);
  const currentUrl = `${location.pathname}${location.search}`;

  const workspaceItems = [
    { to: '/dashboard', label: 'Headline feed', icon: Newspaper },
    { to: '/saved', label: `Saved list (${savedCount})`, icon: Bookmark },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/settings', label: 'Preferences', icon: Settings },
    { to: '/profile', label: 'Editor profile', icon: User },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#1f1f1f]/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Persistent Desktop Dashboard Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] flex flex-col justify-between transition-all duration-200 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Masthead Brand */}
          <div className="h-16 px-6 border-b border-[#e4e0d8] dark:border-[#2e2c28] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-[#1f1f1f] dark:bg-[#f4f1ea] text-white dark:text-[#141312] flex items-center justify-center">
                <Newspaper className="h-4 w-4" />
              </div>
              <div>
                <span className="font-serif text-lg font-bold tracking-tight text-[#1f1f1f] dark:text-[#f4f1ea] block leading-none">
                  NewsRadar
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#da4933] block mt-1">
                  Newsroom
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden p-1 text-[#5c5a55] dark:text-[#aba59b] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Workspace Links */}
          <nav aria-label="Workspace navigation" className="px-4 pt-5 pb-3 space-y-1 border-b border-[#e4e0d8] dark:border-[#2e2c28]">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5c5a55] dark:text-[#aba59b] mb-2">
              Workspace
            </p>
            {workspaceItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/dashboard'
                  ? currentUrl === '/dashboard' || location.pathname.startsWith('/news/')
                  : location.pathname === item.to;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 text-sm rounded-sm transition-colors',
                    isActive
                      ? 'bg-[#1f1f1f] text-white dark:bg-[#f4f1ea] dark:text-[#141312] font-semibold'
                      : 'text-[#1f1f1f] dark:text-[#f4f1ea] hover:bg-[#fffefa] dark:hover:bg-[#262421] hover:text-[#da4933] dark:hover:text-[#e45b46]'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Publisher Desk Navigation */}
          <nav aria-label="News desks" className="px-4 py-4 space-y-1">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5c5a55] dark:text-[#aba59b] mb-2">
              News Desks
            </p>
            {NEWS_SOURCES.map((source) => {
              const target =
                source === 'All'
                  ? '/dashboard'
                  : `/dashboard?source=${encodeURIComponent(source)}`;
              const isActive =
                source === 'All'
                  ? currentUrl === '/dashboard'
                  : currentUrl === target;
              const label = source === 'All' ? 'All news' : source;

              return (
                <NavLink
                  key={source}
                  to={target}
                  onClick={onClose}
                  className={cn(
                    'block px-3 py-1.5 text-sm rounded-sm transition-colors',
                    isActive
                      ? 'bg-[#f5f2eb] dark:bg-[#262421] text-[#da4933] font-semibold'
                      : 'text-[#5c5a55] dark:text-[#aba59b] hover:bg-[#fffefa] dark:hover:bg-[#262421] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea]'
                  )}
                >
                  {label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Admin Details & Sign Out */}
        <div className="p-4 border-t border-[#e4e0d8] dark:border-[#2e2c28] space-y-3">
          <Link
            to="/profile"
            onClick={onClose}
            className="p-3 bg-[#fffefa] dark:bg-[#141312] border border-[#e4e0d8] dark:border-[#2e2c28] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] transition-colors flex items-center gap-3"
          >
            <div className="h-8 w-8 rounded-full bg-[#1f1f1f] dark:bg-[#f4f1ea] text-white dark:text-[#141312] flex items-center justify-center shrink-0">
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1f1f1f] dark:text-[#f4f1ea] truncate">{userEmail}</p>
              <p className="text-[11px] uppercase tracking-wider text-[#5c5a55] dark:text-[#aba59b]">{userRole}</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="w-full inline-flex items-center justify-center gap-2 border border-[#d4cfc5] dark:border-[#3f3c36] bg-white dark:bg-[#141312] px-3.5 py-2 text-xs font-semibold text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#da4933] hover:text-[#da4933] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
