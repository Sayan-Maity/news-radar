import { NavLink, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { cn } from '@/shared/utils/cn';

interface HeaderProps {
  onToggleMenu?: () => void;
}

const TOP_SECTIONS = [
  { label: 'News', to: '/dashboard' },
  { label: 'Saved', to: '/saved' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'Preferences', to: '/settings' },
  { label: 'Profile', to: '/profile' },
];

export const Header = ({ onToggleMenu }: HeaderProps) => {
  const location = useLocation();
  const currentUrl = `${location.pathname}${location.search}`;
  const todayLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="w-full h-16 bg-white dark:bg-[#1c1b19] border-b border-[#e4e0d8] dark:border-[#2e2c28] px-4 sm:px-8 flex items-center justify-between gap-4 z-20 shrink-0 transition-colors duration-200">
      {/* Left: Mobile menu toggle + Edition date */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMenu}
          aria-label="Toggle dashboard sidebar"
          className="lg:hidden p-2 border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#da4933] hover:text-[#da4933] transition-colors"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-[#5c5a55] dark:text-[#aba59b]">
          <span className="font-semibold uppercase tracking-widest text-[#1f1f1f] dark:text-[#f4f1ea]">
            Live Wire
          </span>
          <span className="text-[#d4cfc5] dark:text-[#3f3c36]">•</span>
          <span>{todayLabel}</span>
        </div>
      </div>

      {/* Right: Workspace Tabs + Theme Toggle */}
      <div className="flex items-center h-full gap-6">
        <nav aria-label="Workspace sections" className="hidden md:flex items-center h-full gap-7">
          {TOP_SECTIONS.map((item) => {
            const isActive =
              item.to === '/dashboard'
                ? currentUrl === '/dashboard' ||
                  location.pathname.startsWith('/news/') ||
                  currentUrl.startsWith('/dashboard?source=')
                : location.pathname === item.to;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  'relative h-full inline-flex items-center text-sm font-medium transition-colors',
                  isActive
                    ? 'text-[#da4933]'
                    : 'text-[#1f1f1f] dark:text-[#f4f1ea] hover:text-[#da4933] dark:hover:text-[#e45b46]'
                )}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#da4933]"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
};
