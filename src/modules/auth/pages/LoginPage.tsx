import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { LoginForm } from '../components/LoginForm';

export const LoginPage = () => {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="min-h-screen w-full bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] flex flex-col justify-between px-4 py-8 sm:px-8 transition-colors duration-200">
      {/* Top Broadsheet Masthead */}
      <header className="mx-auto w-full max-w-4xl border-b border-[#1f1f1f] dark:border-[#3f3c36] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#da4933] block">
            Digital Broadsheet Edition
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#f4f1ea]">
            NewsRadar
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs text-[#5c5a55] dark:text-[#aba59b] font-medium">{formattedDate}</p>
          <ThemeToggle />
        </div>
      </header>

      {/* Center Editorial Login Card */}
      <main className="mx-auto w-full max-w-md my-10 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto w-12 h-0.5 bg-[#da4933]" />
          <h2 className="font-serif italic text-3xl sm:text-4xl font-medium text-[#1f1f1f] dark:text-[#f4f1ea] pt-1">
            Reader sign in
          </h2>
          <p className="text-sm text-[#5c5a55] dark:text-[#aba59b]">
            Access live global dispatches, science briefs, and curated editorial coverage.
          </p>
        </div>

        <div className="bg-white dark:bg-[#1c1b19] border border-[#d4cfc5] dark:border-[#2e2c28] p-7 sm:p-8 shadow-sm">
          <LoginForm />
        </div>
      </main>

      {/* Footer Rule */}
      <footer className="mx-auto w-full max-w-4xl border-t border-[#e4e0d8] dark:border-[#2e2c28] pt-4 flex items-center justify-between text-xs text-[#5c5a55] dark:text-[#aba59b]">
        <span>NewsRadar</span>
        <span>Live Public Wire • Protected Edition</span>
      </footer>
    </div>
  );
};
