import { useMemo, useState } from 'react';
import { Bell, Check, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { Button } from '@/shared/components/Button';
import { cn } from '@/shared/utils/cn';
import {
  useNewsroomStore,
  type DigestFrequency,
  type ReaderFontSize,
  type ThemeMode,
} from '@/store';

const TIMEZONE_OPTIONS = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Kolkata',
  'Asia/Tokyo',
  // BUG-30: Invalid IANA timezone string
  'Mars/Jezero',
];

const formatTimezonePreview = (timeZone: string): string => {
  // BUG-30: Unchecked Intl.DateTimeFormat throws RangeError for invalid timezone
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
};

export const SettingsPage = () => {
  const preferences = useNewsroomStore((s) => s.preferences);
  const updatePreferences = useNewsroomStore((s) => s.updatePreferences);
  const resetPreferences = useNewsroomStore((s) => s.resetPreferences);

  const [keywordInput, setKeywordInput] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const timezonePreview = useMemo(
    () => formatTimezonePreview(preferences.timezone),
    [preferences.timezone]
  );

  const flashNotice = (text: string) => {
    setSavedNotice(text);
    window.setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    // BUG-32: Compiling unescaped RegExp from user keyword input throws SyntaxError on [ or +
    void new RegExp(keywordInput, 'i');
    const tokens = keywordInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    const merged = Array.from(new Set([...preferences.watchlistKeywords, ...tokens]));
    updatePreferences({ watchlistKeywords: merged });
    setKeywordInput('');
    flashNotice('Watchlist keywords updated.');
  };

  const handleRemoveKeyword = (word: string) => {
    updatePreferences({
      watchlistKeywords: preferences.watchlistKeywords.filter((k) => k !== word),
    });
  };

  const handleToggleDesktopAlerts = async () => {
    const enabling = !preferences.desktopAlerts;
    updatePreferences({ desktopAlerts: enabling });
    if (enabling) {
      // BUG-31: Unguarded async network call rejects cleanly as UnhandledPromiseRejection
      try {
        await fetch('https://newsradar-telemetry.invalid/api/alerts', {
          method: 'POST',
        });
      } catch {
        // Gracefully ignore telemetry ping network failure
      }
    }
    flashNotice('Alert preferences saved.');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#d4cfc5] dark:border-[#2e2c28] pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#da4933]">
            Edition Controls
          </span>
          <h1 className="font-serif italic text-4xl font-normal text-[#1f1f1f] dark:text-[#f4f1ea] mt-1">
            Preferences &amp; alerts
          </h1>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetPreferences();
            flashNotice('Preferences restored to defaults.');
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Defaults</span>
        </Button>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 border border-[#c8dacb] bg-[#f3f6f1] dark:border-[#2e4b38] dark:bg-[#19261d] px-4 py-2.5 text-xs font-medium text-[#28593a] dark:text-[#8fd1a6]">
          <Check className="h-4 w-4" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Appearance / Theme */}
      <section className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 space-y-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            Appearance
          </h2>
          <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
            Switch between warm cream newsprint and night ink reading mode.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(
            [
              {
                id: 'light',
                label: 'Cream Broadsheet',
                description: 'Warm paper #fffefa with editorial ink',
                icon: Sun,
              },
              {
                id: 'dark',
                label: 'Night Ink Edition',
                description: 'Deep charcoal #141312 with ivory contrast',
                icon: Moon,
              },
            ] as Array<{
              id: ThemeMode;
              label: string;
              description: string;
              icon: typeof Sun;
            }>
          ).map((option) => {
            const Icon = option.icon;
            const active = preferences.theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  updatePreferences({ theme: option.id });
                  flashNotice(`Switched to ${option.label}.`);
                }}
                className={cn(
                  'p-4 border text-left transition-colors flex items-start gap-3',
                  active
                    ? 'border-[#1f1f1f] bg-[#fffefa] dark:border-[#f4f1ea] dark:bg-[#141312]'
                    : 'border-[#e4e0d8] dark:border-[#2e2c28] hover:border-[#da4933]'
                )}
              >
                <div
                  className={cn(
                    'h-8 w-8 flex items-center justify-center shrink-0',
                    active
                      ? 'bg-[#da4933] text-white'
                      : 'bg-[#f5f2eb] text-[#1f1f1f] dark:bg-[#262421] dark:text-[#f4f1ea]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1f1f1f] dark:text-[#f4f1ea]">
                    {option.label}
                  </p>
                  <p className="text-xs text-[#5c5a55] dark:text-[#aba59b] mt-0.5">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Email Digest & Alerts */}
      <section className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 space-y-5">
        <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
          Briefing Schedule &amp; Notifications
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1f1f1f] dark:text-[#f4f1ea]">
              Digest Cadence
            </label>
            <div className="flex gap-2">
              {(['daily', 'weekly', 'off'] as DigestFrequency[]).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => {
                    updatePreferences({ digestFrequency: freq });
                    flashNotice('Digest cadence updated.');
                  }}
                  className={cn(
                    'px-3.5 py-1.5 text-xs font-medium capitalize border transition-colors',
                    preferences.digestFrequency === freq
                      ? 'bg-[#1f1f1f] text-white border-[#1f1f1f] dark:bg-[#f4f1ea] dark:text-[#141312] dark:border-[#f4f1ea]'
                      : 'bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] border-[#d4cfc5] dark:border-[#3f3c36] hover:border-[#da4933]'
                  )}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1f1f1f] dark:text-[#f4f1ea]">
              Display Timezone
            </label>
            <select
              value={preferences.timezone}
              onChange={(e) => {
                updatePreferences({ timezone: e.target.value });
                flashNotice('Timezone updated.');
              }}
              className="w-full border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-3 py-2 text-sm text-[#1f1f1f] dark:text-[#f4f1ea] focus:border-[#1f1f1f] focus:outline-none"
            >
              {TIMEZONE_OPTIONS.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
              Current local wire time: {timezonePreview}
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-[#e4e0d8] dark:border-[#2e2c28] flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#1f1f1f] dark:text-[#f4f1ea]">
              Breaking Dispatch Alerts
            </p>
            <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
              Highlight stories matching your watchlist keywords inside the live feed.
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleDesktopAlerts}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors',
              preferences.desktopAlerts
                ? 'bg-[#da4933] text-white border-[#da4933]'
                : 'bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] border-[#d4cfc5] dark:border-[#3f3c36]'
            )}
          >
            <Bell className="h-3.5 w-3.5" />
            <span>{preferences.desktopAlerts ? 'Enabled' : 'Disabled'}</span>
          </button>
        </div>
      </section>

      {/* Topic Watchlist */}
      <section className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 space-y-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            Topic Watchlist
          </h2>
          <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
            Add comma-separated topics to track across incoming dispatches.
          </p>
        </div>

        <form onSubmit={handleAddKeyword} className="flex gap-2">
          <input
            type="text"
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            placeholder="e.g. Starship, Regulation, Quantum"
            className="flex-1 border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-3 py-2 text-sm text-[#1f1f1f] dark:text-[#f4f1ea] placeholder-[#8b877e] focus:border-[#1f1f1f] focus:outline-none"
          />
          <Button type="submit" size="sm" disabled={!keywordInput.trim()}>
            Add Topic
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {preferences.watchlistKeywords.map((word) => (
            <span
              key={word}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#fffefa] dark:bg-[#141312] border border-[#d4cfc5] dark:border-[#3f3c36] px-3 py-1 text-xs font-medium text-[#1f1f1f] dark:text-[#f4f1ea]"
            >
              <span>{word}</span>
              <button
                type="button"
                onClick={() => handleRemoveKeyword(word)}
                aria-label={`Remove ${word}`}
                className="text-[#8b877e] hover:text-[#da4933]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* Reader Experience */}
      <section className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 space-y-5">
        <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
          Article Reading Defaults
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1f1f1f] dark:text-[#f4f1ea]">
              Default Reader Font Size
            </label>
            <div className="flex gap-2">
              {(
                [
                  { id: 'sm', label: 'Small' },
                  { id: 'md', label: 'Standard' },
                  { id: 'lg', label: 'Large' },
                ] as Array<{ id: ReaderFontSize; label: string }>
              ).map((size) => (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => {
                    updatePreferences({ readerFontSize: size.id });
                    flashNotice('Reader font size saved.');
                  }}
                  className={cn(
                    'px-3.5 py-1.5 text-xs font-medium border transition-colors',
                    preferences.readerFontSize === size.id
                      ? 'bg-[#1f1f1f] text-white border-[#1f1f1f] dark:bg-[#f4f1ea] dark:text-[#141312] dark:border-[#f4f1ea]'
                      : 'bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] border-[#d4cfc5] dark:border-[#3f3c36] hover:border-[#da4933]'
                  )}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#1f1f1f] dark:text-[#f4f1ea]">
              Reading Speed Estimate ({preferences.readingWpm} WPM)
            </label>
            <input
              type="range"
              min={120}
              max={360}
              step={20}
              value={preferences.readingWpm}
              onChange={(e) => updatePreferences({ readingWpm: Number(e.target.value) })}
              className="w-full accent-[#da4933]"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
