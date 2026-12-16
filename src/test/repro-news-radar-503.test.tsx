import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SavedArticlesPage } from '@/modules/news/pages/SavedArticlesPage';
import { useNewsroomStore } from '@/store';

describe('NEWS-RADAR-M Clipboard batch sync fix', () => {
  it('copies all links successfully without throwing 503 error', async () => {
    // Seed an article
    useNewsroomStore.setState({
      savedArticles: [
        {
          article: {
            id: 101,
            title: 'Test Article Title',
            newsSite: 'Spaceflight Now',
            summary: 'Test summary',
            publishedAt: '2025-01-01T00:00:00Z',
            externalUrl: 'https://example.com/article',
            imageUrl: '',
            authorName: 'Test Author',
            featured: false,
          },
          savedAt: new Date().toISOString(),
          note: 'Test note',
          collectionId: 'all',
        },
      ],
    });

    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });

    render(
      <MemoryRouter>
        <SavedArticlesPage />
      </MemoryRouter>
    );

    const copyButton = screen.getByRole('button', { name: /Copy links/i });
    expect(copyButton).toBeInTheDocument();

    // Should not throw unhandled rejection or error
    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        'Test Article Title\nhttps://example.com/article'
      );
      expect(screen.getByRole('button', { name: /Copied/i })).toBeInTheDocument();
    });
  });
});
