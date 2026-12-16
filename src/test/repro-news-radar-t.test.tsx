import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SettingsPage } from '@/modules/settings/pages/SettingsPage';

describe('NEWS-RADAR-T SettingsPage desktop alerts telemetry fix', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('handles desktop alert toggle without unhandled promise rejection when fetch fails', async () => {
    const unhandledRejections: unknown[] = [];
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      unhandledRejections.push(event.reason);
      event.preventDefault();
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>
    );

    // Find desktop alerts button toggle
    const toggleButton = screen.getByRole('button', { name: /disabled/i });
    fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(screen.getByText(/alert preferences saved/i)).toBeInTheDocument();
    });

    // Give a brief tick to ensure any async rejections would have surfaced
    await new Promise((resolve) => setTimeout(resolve, 50));

    window.removeEventListener('unhandledrejection', handleUnhandledRejection);

    expect(unhandledRejections).toHaveLength(0);
  });
});
