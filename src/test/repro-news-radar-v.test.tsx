import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SettingsPage } from '@/modules/settings/pages/SettingsPage';
import { useNewsroomStore } from '@/store';

describe('NEWS-RADAR-V Timezone Bug', () => {
  it('gracefully handles invalid timezone when preferences.timezone is set to Mars/Jezero or similar', () => {
    // Force store timezone to Mars/Jezero
    useNewsroomStore.setState({
      preferences: {
        ...useNewsroomStore.getState().preferences,
        timezone: 'Mars/Jezero',
      },
    });

    expect(() => {
      render(
        <MemoryRouter>
          <SettingsPage />
        </MemoryRouter>
      );
    }).not.toThrow();

    expect(screen.getByRole('heading', { name: 'Preferences & alerts' })).toBeInTheDocument();
  });
});
