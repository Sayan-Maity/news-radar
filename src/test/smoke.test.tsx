import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from '@/modules/auth/pages/LoginPage';
import { ENV } from '@/core/config/env';

describe('NewsRadar baseline smoke checks', () => {
  it('renders login page with demo credentials in placeholders', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'NewsRadar' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(ENV.DEMO_CREDENTIALS.email)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(ENV.DEMO_CREDENTIALS.password)).toBeInTheDocument();
  });
});
