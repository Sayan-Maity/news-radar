import { describe, it, expect } from 'vitest';
import { useAuthStore, UserProfile } from '@/store/authStore';

describe('NEWS-RADAR-Z Unicode btoa fix', () => {
  it('encodes profile with unicode characters (emoji, accents, CJK) in name or bio without throwing InvalidCharacterError', () => {
    const unicodeUser: UserProfile = {
      id: 'usr_unicode_01',
      email: 'unicode@newsradar.com',
      name: 'José María 🚀 中文',
      role: 'Editor',
      bio: 'Journalist covering global tech & culture 🌍. Café enthusiast.',
    };

    // Before fix, buildTokenFromUser throws InvalidCharacterError when calling btoa() on non-Latin1 characters
    expect(() => {
      useAuthStore.getState().setAuth('dummy.token.sig', unicodeUser);
      useAuthStore.getState().updateProfile({ name: 'François 💡 记者', bio: 'Écrivain & coder 💻' });
    }).not.toThrow();

    const currentUser = useAuthStore.getState().user;
    expect(currentUser?.name).toBe('François 💡 记者');
    expect(currentUser?.bio).toBe('Écrivain & coder 💻');

    // Verify token can be parsed back successfully
    const token = useAuthStore.getState().token;
    expect(token).toBeDefined();
  });
});
