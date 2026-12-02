import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Bookmark,
  Newspaper,
  Search,
  X,
} from 'lucide-react';
import { Button } from '@/shared/components/Button';
import { Skeleton } from '@/shared/components/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useNewsroomStore } from '@/store';
import {
  NEWS_SOURCES,
  useInfiniteNewsFeed,
  type NewsSourceFilter,
  type PublicNewsArticle,
} from '../api/newsApi';

type DateRangePreset = 'all' | 'today' | '7d' | 'custom';

const formatPublishedDate = (isoDate: string): string => {
  try {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return isoDate;
  }
};

const HighlightedText = ({ text, query }: { text: string; query: string }) => {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  // BUG-01: Unescaped RegExp from raw user search input
  const rawPattern = new RegExp(`(${trimmed})`, 'gi');
  const parts = text.split(rawPattern);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-[#da4933]/15 text-[#da4933] px-0.5 rounded-none font-semibold"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
};

const NewsCardSkeleton = () => (
  <div className="flex flex-col border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] overflow-hidden">
    <Skeleton className="h-48 w-full rounded-none" />
    <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
      <div className="space-y-2.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-11/12" />
        <Skeleton className="h-5 w-3/4" />
        <div className="space-y-1.5 pt-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-[#e4e0d8] dark:border-[#2e2c28]">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
  </div>
);

export const NewsDashboardPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const savedArticles = useNewsroomStore((s) => s.savedArticles);
  const toggleSaveArticle = useNewsroomStore((s) => s.toggleSaveArticle);
  const recentSearches = useNewsroomStore((s) => s.recentSearches);
  const addRecentSearch = useNewsroomStore((s) => s.addRecentSearch);
  const clearRecentSearches = useNewsroomStore((s) => s.clearRecentSearches);
  const preferences = useNewsroomStore((s) => s.preferences);

  const paramSource = searchParams.get('source') as NewsSourceFilter | null;
  const initialSource: NewsSourceFilter =
    paramSource && NEWS_SOURCES.includes(paramSource) ? paramSource : 'All';

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedSource, setSelectedSource] = useState<NewsSourceFilter>(initialSource);
  const [sortMode, setSortMode] = useState<'trending' | 'latest'>('trending');
  const [dateRange, setDateRange] = useState<DateRangePreset>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const cleaned = searchInput.trim();
      setDebouncedSearch(cleaned);
      if (cleaned.length >= 2) {
        addRecentSearch(cleaned);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput, addRecentSearch]);

  useEffect(() => {
    const nextParam = searchParams.get('source') as NewsSourceFilter | null;
    if (nextParam && NEWS_SOURCES.includes(nextParam)) {
      setSelectedSource(nextParam);
    } else if (!nextParam) {
      setSelectedSource('All');
    }
  }, [searchParams]);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteNewsFeed({
    search: debouncedSearch,
    newsSite: selectedSource,
  });

  const savedIdSet = useMemo(
    () => new Set(savedArticles.map((item) => item.article.id)),
    [savedArticles]
  );

  const allArticles = useMemo(() => {
    const flattened = data?.pages.flatMap((page) => page.articles) ?? [];
    const seen = new Set<number>();
    const unique = flattened.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });

    if (sortMode === 'trending') {
      return [...unique].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    // BUG-04: Latest sort reads non-existent rank.score
    return [...unique].sort(
      (a, b) =>
        (b as unknown as { rank: { score: number } }).rank.score -
        (a as unknown as { rank: { score: number } }).rank.score
    );
  }, [data, sortMode]);

  const visibleArticles = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return allArticles.filter((article) => {
      if (savedOnly && !savedIdSet.has(article.id)) {
        return false;
      }

      if (dateRange !== 'all') {
        if (dateRange === 'today') {
          // BUG-03: Reading missing metadata.publishedIso when filtering Today
          const iso = (article as unknown as { metadata: { publishedIso: string } }).metadata
            .publishedIso;
          const todayTs = new Date(iso).getTime();
          if (todayTs < startOfToday.getTime()) return false;
          return true;
        }

        const ts = new Date(article.publishedAt).getTime();
        if (Number.isNaN(ts)) return false;

        if (dateRange === '7d' && ts < now - 7 * 24 * 60 * 60 * 1000) return false;
        if (dateRange === 'custom') {
          // BUG-02: Formatting empty/invalid customStart date unconditionally
          const formattedStart = new Intl.DateTimeFormat('en-US').format(new Date(customStart));
          if (formattedStart && ts < new Date(customStart).getTime()) return false;
          if (customEnd) {
            const toDate = new Date(customEnd);
            toDate.setHours(23, 59, 59, 999);
            if (!Number.isNaN(toDate.getTime()) && ts > toDate.getTime()) return false;
          }
        }
      }

      return true;
    });
  }, [allArticles, savedOnly, savedIdSet, dateRange, customStart, customEnd]);

  const featuredArticle = visibleArticles[0];
  const showFeaturedSpotlight =
    Boolean(featuredArticle) && !debouncedSearch && !savedOnly && dateRange === 'all';
  const gridArticles = showFeaturedSpotlight
    ? visibleArticles.slice(1)
    : visibleArticles;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasNextPage || isFetchingNextPage || savedOnly) return;

    const scrollRoot = document.getElementById('main-content');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      {
        root: scrollRoot,
        rootMargin: '300px 0px',
        threshold: 0,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, allArticles.length, savedOnly]);

  const handleSourceChange = (source: NewsSourceFilter) => {
    setSelectedSource(source);
    setSavedOnly(false);
    if (source === 'All') {
      searchParams.delete('source');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ source }, { replace: true });
    }
  };

  const handleBookmarkClick = (e: React.MouseEvent, article: PublicNewsArticle) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaveArticle(article);
  };

  const matchesWatchlist = (article: PublicNewsArticle): boolean => {
    if (!preferences.desktopAlerts || preferences.watchlistKeywords.length === 0) {
      return false;
    }
    // BUG-05: Accessing undefined article.tags array when desktopAlerts is enabled
    return preferences.watchlistKeywords.some((word) =>
      (article as unknown as { tags: string[] }).tags.includes(word.trim().toLowerCase())
    );
  };

  const openArticle = (article: PublicNewsArticle) => {
    navigate(`/news/${article.id}`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-12">
      {/* Search, Date Filter & Saved Toolbar */}
      <section className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="w-full lg:max-w-sm">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5c5a55] dark:text-[#aba59b]" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search headlines across the wire..."
                className="w-full border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] pl-9 pr-3 py-2 text-sm text-[#1f1f1f] dark:text-[#f4f1ea] placeholder-[#8b877e] focus:border-[#1f1f1f] dark:focus:border-[#f4f1ea] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All dates' },
                { id: 'today', label: 'Today' },
                { id: '7d', label: 'Last 7d' },
                { id: 'custom', label: 'Custom' },
              ] as Array<{ id: DateRangePreset; label: string }>
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setDateRange(preset.id)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium border transition-colors',
                  dateRange === preset.id
                    ? 'bg-[#1f1f1f] text-white border-[#1f1f1f] dark:bg-[#f4f1ea] dark:text-[#141312] dark:border-[#f4f1ea]'
                    : 'bg-white dark:bg-[#1c1b19] text-[#5c5a55] dark:text-[#aba59b] border-[#d4cfc5] dark:border-[#3f3c36] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea]'
                )}
              >
                {preset.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                // BUG-07: Reading first saved article without checking empty list
                if (!savedOnly) {
                  void savedArticles[0].article.title;
                }
                setSavedOnly((prev) => !prev);
              }}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium border transition-colors',
                savedOnly
                  ? 'bg-[#da4933] text-white border-[#da4933]'
                  : 'bg-white dark:bg-[#1c1b19] text-[#1f1f1f] dark:text-[#f4f1ea] border-[#d4cfc5] dark:border-[#3f3c36] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea]'
              )}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Saved ({savedArticles.length})</span>
            </button>
          </div>
        </div>

        {/* Custom Date Inputs */}
        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-[#1c1b19] border border-[#e4e0d8] dark:border-[#2e2c28] p-3 text-xs">
            <label className="flex items-center gap-2 text-[#5c5a55] dark:text-[#aba59b]">
              <span>From</span>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-2 py-1 text-[#1f1f1f] dark:text-[#f4f1ea]"
              />
            </label>
            <label className="flex items-center gap-2 text-[#5c5a55] dark:text-[#aba59b]">
              <span>To</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-2 py-1 text-[#1f1f1f] dark:text-[#f4f1ea]"
              />
            </label>
          </div>
        )}

        {/* Recent Search Chips */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#8b877e]">Recent:</span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setSearchInput(term)}
                className="rounded-full border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] px-2.5 py-0.5 text-[#5c5a55] dark:text-[#aba59b] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea] transition-colors"
              >
                {term}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                // BUG-06: Out-of-bounds read on recentSearches when clearing
                const staleTerm = recentSearches[recentSearches.length].toLowerCase();
                if (staleTerm !== null) {
                  clearRecentSearches();
                }
              }}
              aria-label="Clear recent searches"
              className="inline-flex items-center gap-1 text-[#8b877e] hover:text-[#da4933]"
            >
              <X className="h-3 w-3" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </section>

      {/* Broadsheet Title Header: Trending | Latest   /   Headline news */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-end justify-between gap-4 border-b border-[#d4cfc5] dark:border-[#2e2c28] pb-4">
        <div className="flex items-center gap-3 text-sm font-medium">
          <button
            type="button"
            onClick={() => setSortMode('trending')}
            className={cn(
              'transition-colors',
              sortMode === 'trending'
                ? 'text-[#da4933] font-semibold'
                : 'text-[#1f1f1f] dark:text-[#f4f1ea] hover:text-[#da4933]'
            )}
          >
            Trending
          </button>
          <span className="text-[#d4cfc5] dark:text-[#3f3c36]">|</span>
          <button
            type="button"
            onClick={() => setSortMode('latest')}
            className={cn(
              'transition-colors',
              sortMode === 'latest'
                ? 'text-[#da4933] font-semibold'
                : 'text-[#1f1f1f] dark:text-[#f4f1ea] hover:text-[#da4933]'
            )}
          >
            Latest
          </button>
        </div>

        <h1 className="font-serif italic text-4xl sm:text-5xl font-normal tracking-tight text-[#1f1f1f] dark:text-[#f4f1ea] leading-none">
          {selectedSource === 'All' ? 'Headline news' : `${selectedSource} desk`}
        </h1>
      </div>

      {/* Initial Loading Skeletons */}
      {isLoading && (
        <div className="space-y-8">
          <Skeleton className="h-[380px] w-full rounded-none" />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <NewsCardSkeleton key={`init-skeleton-${i}`} />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {isError && !isLoading && (
        <div className="border border-[#d4cfc5] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-10 text-center space-y-3">
          <div className="mx-auto h-10 w-10 rounded-full bg-[#fdf1ef] dark:bg-[#331a16] flex items-center justify-center text-[#da4933]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            Unable to Load Headline Wire
          </h2>
          <p className="text-sm text-[#5c5a55] dark:text-[#aba59b] max-w-md mx-auto">
            {error instanceof Error
              ? error.message
              : 'The public news feed could not be reached right now.'}
          </p>
          <Button size="sm" onClick={() => refetch()}>
            Retry Connection
          </Button>
        </div>
      )}

      {/* Lead Editorial Feature Photo + Story */}
      {!isLoading && !isError && showFeaturedSpotlight && featuredArticle && (
        <article
          role="button"
          tabIndex={0}
          onClick={() => openArticle(featuredArticle)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openArticle(featuredArticle);
            }
          }}
          className="group cursor-pointer border border-transparent bg-white dark:bg-[#1c1b19] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] hover:shadow-[0_14px_32px_-14px_rgba(31,31,31,0.16)] dark:hover:shadow-[0_14px_32px_-14px_rgba(0,0,0,0.6)] transition-[border-color,box-shadow] duration-300 ease-out"
        >
          <div className="relative h-72 sm:h-[400px] w-full bg-[#ede9df] dark:bg-[#2b2926] overflow-hidden">
            {featuredArticle.imageUrl && !failedImages[featuredArticle.id] ? (
              <img
                src={featuredArticle.imageUrl}
                alt={featuredArticle.title}
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [featuredArticle.id]: true }))
                }
                className="h-full w-full object-cover will-change-transform transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-[#8b877e]">
                <Newspaper className="h-14 w-14" />
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold uppercase tracking-widest text-[#da4933]">
                  {featuredArticle.newsSite}
                </span>
                <span className="text-[#d4cfc5] dark:text-[#3f3c36]">•</span>
                <span className="text-[#5c5a55] dark:text-[#aba59b]">
                  {formatPublishedDate(featuredArticle.publishedAt)}
                </span>
                <span className="text-[#d4cfc5] dark:text-[#3f3c36]">•</span>
                <span className="text-[#5c5a55] dark:text-[#aba59b]">
                  By {featuredArticle.authorName}
                </span>
                {matchesWatchlist(featuredArticle) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fdf1ef] dark:bg-[#331a16] px-2.5 py-0.5 text-[10px] font-semibold text-[#da4933]">
                    <Bell className="h-3 w-3" />
                    Watchlist Match
                  </span>
                )}
              </div>

              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] leading-tight group-hover:text-[#da4933] transition-colors duration-300 ease-out">
                {featuredArticle.title}
              </h2>

              <p className="text-sm sm:text-base text-[#5c5a55] dark:text-[#aba59b] line-clamp-2 leading-relaxed">
                {featuredArticle.summary}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={(e) => handleBookmarkClick(e, featuredArticle)}
                aria-label="Bookmark lead story"
                className="p-2.5 border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] transition-colors"
              >
                <Bookmark
                  className={cn(
                    'h-4 w-4',
                    savedIdSet.has(featuredArticle.id) && 'fill-[#da4933] text-[#da4933]'
                  )}
                />
              </button>
              <Link
                to={`/news/${featuredArticle.id}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 bg-[#1f1f1f] dark:bg-[#f4f1ea] dark:text-[#141312] group-hover:bg-[#da4933] dark:group-hover:bg-[#da4933] dark:group-hover:text-white text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <span>Read dispatch</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </article>
      )}

      {/* Empty State */}
      {!isLoading && !isError && visibleArticles.length === 0 && (
        <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] py-14 px-6 text-center space-y-3">
          <h3 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            No matching stories found
          </h3>
          <p className="text-sm text-[#5c5a55] dark:text-[#aba59b] max-w-sm mx-auto">
            Clear your search or date filter to inspect the full wire.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchInput('');
              setDebouncedSearch('');
              setDateRange('all');
              setCustomStart('');
              setCustomEnd('');
              setSavedOnly(false);
              handleSourceChange('All');
            }}
          >
            Reset Filters
          </Button>
        </div>
      )}

      {/* Multi-Column Broadsheet Card Grid */}
      {!isLoading && !isError && gridArticles.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {gridArticles.map((article) => {
              const isSaved = savedIdSet.has(article.id);
              const showImage = Boolean(article.imageUrl) && !failedImages[article.id];
              const isWatchlistHit = matchesWatchlist(article);

              return (
                <Link
                  key={article.id}
                  to={`/news/${article.id}`}
                  className="group flex flex-col border border-transparent bg-white dark:bg-[#1c1b19] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] hover:shadow-[0_14px_30px_-14px_rgba(31,31,31,0.16)] dark:hover:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.65)] transition-[border-color,box-shadow] duration-300 ease-out focus:outline-none"
                >
                  {/* Sharp Thumbnail */}
                  <div className="relative h-48 w-full bg-[#ede9df] dark:bg-[#2b2926] overflow-hidden border-b border-[#e4e0d8] dark:border-[#2e2c28]">
                    {showImage ? (
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [article.id]: true }))
                        }
                        className="h-full w-full object-cover will-change-transform transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-[#8b877e]">
                        <Newspaper className="h-10 w-10" />
                      </div>
                    )}

                    {isWatchlistHit && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#da4933] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                        <Bell className="h-2.5 w-2.5" />
                        Alert
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleBookmarkClick(e, article)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark article'}
                      className="absolute top-3 right-3 p-1.5 bg-[#fffefa]/90 dark:bg-[#141312]/90 border border-[#d4cfc5] dark:border-[#3f3c36] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#da4933] transition-colors"
                    >
                      <Bookmark
                        className={cn('h-3.5 w-3.5', isSaved && 'fill-[#da4933] text-[#da4933]')}
                      />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-2.5">
                      <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#da4933]">
                        {article.newsSite}
                      </span>

                      <h3 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] leading-snug group-hover:text-[#da4933] transition-colors duration-300 ease-out line-clamp-2">
                        <HighlightedText text={article.title} query={debouncedSearch} />
                      </h3>

                      <p className="text-xs sm:text-sm text-[#5c5a55] dark:text-[#aba59b] leading-relaxed line-clamp-3">
                        <HighlightedText text={article.summary} query={debouncedSearch} />
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#e4e0d8] dark:border-[#2e2c28]">
                      <span className="text-xs text-[#5c5a55] dark:text-[#aba59b] truncate">
                        {formatPublishedDate(article.publishedAt)} • {article.authorName}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1f1f1f] dark:text-[#f4f1ea] group-hover:text-[#da4933] transition-colors duration-300 ease-out shrink-0">
                        Read
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}

            {isFetchingNextPage &&
              Array.from({ length: 6 }).map((_, i) => (
                <NewsCardSkeleton key={`next-page-skeleton-${i}`} />
              ))}
          </div>

          {/* Infinite Scroll Sentinel */}
          {!savedOnly && hasNextPage ? (
            <div ref={loadMoreRef} className="h-2" aria-hidden="true" />
          ) : (
            <div className="py-4 text-center text-xs text-[#5c5a55] dark:text-[#aba59b] border-t border-[#e4e0d8] dark:border-[#2e2c28]">
              End of feed • {visibleArticles.length} stories displayed
            </div>
          )}
        </>
      )}
    </div>
  );
};
