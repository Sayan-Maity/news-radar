import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { captureAppException } from '@/core/monitoring/sentry';

export const PUBLIC_NEWS_API_BASE = 'https://api.spaceflightnewsapi.net/v4/articles/';
export const NEWS_PAGE_SIZE = 12;

export const NEWS_SOURCES = [
  'All',
  'TechCrunch',
  'Reuters',
  'CNBC',
  'Arstechnica',
  'NASA',
  'SpaceNews',
  'Space.com',
  'Phys',
] as const;

export type NewsSourceFilter = (typeof NEWS_SOURCES)[number];

interface RawAuthor {
  name: string;
}

interface RawArticle {
  id: number;
  title: string;
  url: string;
  image_url?: string;
  news_site: string;
  summary: string;
  published_at: string;
  featured?: boolean;
  authors?: RawAuthor[];
}

interface RawPaginatedResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: RawArticle[];
}

export interface PublicNewsArticle {
  id: number;
  title: string;
  summary: string;
  newsSite: string;
  authorName: string;
  publishedAt: string;
  imageUrl?: string;
  externalUrl: string;
  featured: boolean;
}

export interface NewsPageResult {
  articles: PublicNewsArticle[];
  totalCount: number;
  offset: number;
  nextOffset: number | null;
}

const mapArticle = (raw: RawArticle): PublicNewsArticle => ({
  id: raw.id,
  title: raw.title,
  summary: raw.summary?.trim() || '',
  newsSite: raw.news_site || 'Wire Service',
  authorName: raw.authors?.[0]?.name || raw.news_site || 'Editorial Desk',
  publishedAt: raw.published_at,
  imageUrl: raw.image_url,
  externalUrl: raw.url,
  featured: Boolean(raw.featured),
});

export const fetchNewsPage = async ({
  offset = 0,
  limit = NEWS_PAGE_SIZE,
  search,
  newsSite,
}: {
  offset?: number;
  limit?: number;
  search?: string;
  newsSite?: string;
}): Promise<NewsPageResult> => {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  if (search?.trim()) {
    params.set('search', search.trim());
  }
  if (newsSite && newsSite !== 'All') {
    params.set('news_site', newsSite);
  }

  const requestUrl = `${PUBLIC_NEWS_API_BASE}?${params.toString()}`;

  try {
    const response = await fetch(requestUrl, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Public news API responded with status ${response.status}`);
    }

    const payload = (await response.json()) as RawPaginatedResponse;
    const articles = Array.isArray(payload.results)
      ? payload.results.map(mapArticle)
      : [];

    const nextOffset =
      payload.next && articles.length > 0 ? offset + limit : null;

    return {
      articles,
      totalCount: payload.count ?? articles.length,
      offset,
      nextOffset,
    };
  } catch (error) {
    captureAppException(error, {
      endpoint: requestUrl,
      operation: 'fetchNewsPage',
      offset,
      limit,
    });
    throw error;
  }
};

export const fetchNewsArticleById = async (
  id: string
): Promise<PublicNewsArticle> => {
  const requestUrl = `${PUBLIC_NEWS_API_BASE}${encodeURIComponent(id)}/`;

  try {
    const response = await fetch(requestUrl, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Article ${id} request failed with status ${response.status}`);
    }

    const raw = (await response.json()) as RawArticle;
    return mapArticle(raw);
  } catch (error) {
    captureAppException(error, {
      endpoint: requestUrl,
      operation: 'fetchNewsArticleById',
      articleId: id,
    });
    throw error;
  }
};

export const useInfiniteNewsFeed = ({
  search,
  newsSite,
}: {
  search?: string;
  newsSite?: string;
}) =>
  useInfiniteQuery({
    queryKey: ['public-news-infinite', { search: search || '', newsSite: newsSite || 'All' }],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      fetchNewsPage({
        offset: pageParam,
        limit: NEWS_PAGE_SIZE,
        search,
        newsSite,
      }),
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });

export const useNewsArticle = (id: string | undefined) =>
  useQuery({
    queryKey: ['public-news-article', id],
    queryFn: () => fetchNewsArticleById(id as string),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
