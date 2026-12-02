import { Moon, Sun } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { useNewsroomStore } from '@/store';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle = ({ className }: ThemeToggleProps) => {
  const theme = useNewsroomStore((s) => s.preferences.theme);
  const toggleTheme = useNewsroomStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light edition' : 'Switch to dark edition'}
      title={isDark ? 'Switch to light edition' : 'Switch to dark edition'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
        'border-[#d4cfc5] bg-[#fffefa] text-[#1f1f1f] hover:border-[#da4933] hover:text-[#da4933]',
        'dark:border-[#3f3c36] dark:bg-[#1c1b19] dark:text-[#f4f1ea] dark:hover:border-[#e45b46] dark:hover:text-[#e45b46]',
        className
      )}
    >
      {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
};
