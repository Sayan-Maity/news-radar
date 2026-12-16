import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProfilePage } from '@/modules/profile/pages/ProfilePage';

describe('NEWS-RADAR-Y ProfilePage session sync bug fix', () => {
  it('does not throw TypeError when newsradar_session_meta is missing from localStorage', () => {
    window.localStorage.removeItem('newsradar_session_meta');

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    const syncButton = screen.getByRole('button', { name: /Sync Session Token/i });
    expect(syncButton).toBeInTheDocument();

    // Clicking sync session when localStorage key is null should not throw TypeError
    expect(() => {
      fireEvent.click(syncButton);
    }).not.toThrow();
  });
});
