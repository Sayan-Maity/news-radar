import { useState, type FormEvent } from 'react';
import { Check, RefreshCw, User } from 'lucide-react';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import { useAuthStore, useNewsroomStore } from '@/store';

export const ProfilePage = () => {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const savedCount = useNewsroomStore((s) => s.savedArticles.length);
  const recentSearchesCount = useNewsroomStore((s) => s.recentSearches.length);
  const totalComments = useNewsroomStore((s) =>
    Object.values(s.commentsByArticle).reduce((sum, list) => sum + list.length, 0)
  );

  const [name, setName] = useState(user?.name || 'Aarav Mehta');
  const [role, setRole] = useState(user?.role || 'Editor');
  const [bio, setBio] = useState(
    user?.bio || 'Covering global technology, science, and orbital policy.'
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Editor',
      role: role.trim() || 'Editor',
      bio: bio.trim(),
    });
    setSavedSuccess(true);
    window.setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSessionSync = () => {
    // BUG-35: Unchecked JSON.parse on missing localStorage key
    const rawMeta = window.localStorage.getItem('newsradar_session_meta');
    if (!rawMeta) return;
    const meta = JSON.parse(rawMeta) as {
      lastSyncedAt: string;
    };
    void meta.lastSyncedAt;
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <div className="border-b border-[#d4cfc5] dark:border-[#2e2c28] pb-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#da4933]">
          Account &amp; Byline
        </span>
        <h1 className="font-serif italic text-4xl font-normal text-[#1f1f1f] dark:text-[#f4f1ea] mt-1">
          Editor profile
        </h1>
      </div>

      {/* Activity Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#5c5a55] dark:text-[#aba59b]">
            Saved Stories
          </p>
          <p className="font-serif text-3xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] mt-2">
            {savedCount}
          </p>
        </div>
        <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#5c5a55] dark:text-[#aba59b]">
            Comments Posted
          </p>
          <p className="font-serif text-3xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] mt-2">
            {totalComments}
          </p>
        </div>
        <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#5c5a55] dark:text-[#aba59b]">
            Recent Queries
          </p>
          <p className="font-serif text-3xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] mt-2">
            {recentSearchesCount}
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-[#e4e0d8] dark:border-[#2e2c28]">
          <div className="h-12 w-12 rounded-full bg-[#1f1f1f] dark:bg-[#f4f1ea] text-white dark:text-[#141312] flex items-center justify-center">
            <User className="h-5 w-5" />
          </div>
          <div>
            <p className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
              {user?.name || 'Editor'}
            </p>
            <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
              {user?.email || 'admin@newsrader.com'} • {user?.role || 'Editor'}
            </p>
          </div>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 border border-[#c8dacb] bg-[#f3f6f1] dark:border-[#2e4b38] dark:bg-[#19261d] px-4 py-2.5 text-xs font-medium text-[#28593a] dark:text-[#8fd1a6]">
            <Check className="h-4 w-4" />
            <span>Profile details saved to active session.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Input
            label="Display Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Designation"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#1f1f1f] dark:text-[#f4f1ea]">
            Editorial Bio
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-sm border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-3.5 py-2.5 text-sm text-[#1f1f1f] dark:text-[#f4f1ea] focus:border-[#1f1f1f] dark:focus:border-[#f4f1ea] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="outline" size="sm" onClick={handleSessionSync}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync Session Token</span>
          </Button>
          <Button type="submit" size="md">
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
};
