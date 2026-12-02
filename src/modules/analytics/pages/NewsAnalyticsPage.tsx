import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/shared/components/Skeleton';
import { useInfiniteNewsFeed } from '@/modules/news/api/newsApi';
import { useNewsroomStore } from '@/store';

export const NewsAnalyticsPage = () => {
  const { data, isLoading } = useInfiniteNewsFeed({ newsSite: 'All' });
  const savedCount = useNewsroomStore((s) => s.savedArticles.length);
  const theme = useNewsroomStore((s) => s.preferences.theme);
  const isDark = theme === 'dark';

  const gridStroke = isDark ? '#2e2c28' : '#e4e0d8';
  const tickColor = isDark ? '#aba59b' : '#5c5a55';
  const barFill = isDark ? '#f4f1ea' : '#1f1f1f';
  const tooltipStyle = {
    backgroundColor: isDark ? '#1c1b19' : '#fffefa',
    borderColor: isDark ? '#3f3c36' : '#d4cfc5',
    color: isDark ? '#f4f1ea' : '#1f1f1f',
    fontSize: '12px',
  };

  const articles = useMemo(() => {
    const flattened = data?.pages.flatMap((page) => page.articles) ?? [];
    const seen = new Set<number>();
    return flattened.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [data]);

  const publisherData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of articles) {
      const site = article.newsSite || 'Unknown';
      counts.set(site, (counts.get(site) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [articles]);

  const timelineData = useMemo(() => {
    const dayCounts = new Map<string, number>();
    for (const article of articles) {
      const parsed = new Date(article.publishedAt);
      if (Number.isNaN(parsed.getTime())) continue;
      const key = parsed.toISOString().slice(0, 10);
      dayCounts.set(key, (dayCounts.get(key) ?? 0) + 1);
    }
    return Array.from(dayCounts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, stories]) => ({
        date: date.slice(5),
        stories,
      }));
  }, [articles]);

  const topAuthors = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of articles) {
      const author = article.authorName || 'Editorial Desk';
      counts.set(author, (counts.get(author) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [articles]);

  const avgWordCount = useMemo(() => {
    if (articles.length === 0) return 0;
    const totalWords = articles.reduce((sum, item) => {
      const words = item.summary ? item.summary.trim().split(/\s+/).filter(Boolean).length : 0;
      return sum + words;
    }, 0);
    return Math.round(totalWords / articles.length);
  }, [articles]);

  const totalCatalog = data?.pages[0]?.totalCount ?? articles.length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      <div className="border-b border-[#d4cfc5] dark:border-[#2e2c28] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#da4933]">
            Wire Telemetry
          </span>
          <h1 className="font-serif italic text-4xl font-normal text-[#1f1f1f] dark:text-[#f4f1ea] mt-1">
            Newsroom analytics
          </h1>
        </div>
        <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
          Sampled from {articles.length} loaded stories ({totalCatalog.toLocaleString()} indexed)
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#5c5a55] dark:text-[#aba59b]">
                Loaded Dispatches
              </p>
              <p className="font-serif text-3xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] mt-2">
                {articles.length}
              </p>
            </div>
            <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#5c5a55] dark:text-[#aba59b]">
                Active Publishers
              </p>
              <p className="font-serif text-3xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] mt-2">
                {publisherData.length}
              </p>
            </div>
            <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#5c5a55] dark:text-[#aba59b]">
                Avg Summary Length
              </p>
              <p className="font-serif text-3xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] mt-2">
                {avgWordCount}{' '}
                <span className="text-sm font-sans font-normal text-[#5c5a55] dark:text-[#aba59b]">
                  words
                </span>
              </p>
            </div>
            <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#da4933]">
                Saved Reading List
              </p>
              <p className="font-serif text-3xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] mt-2">
                {savedCount}
              </p>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 space-y-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
                  Stories by Publisher
                </h2>
                <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
                  Top wire contributors in the current feed slice
                </p>
              </div>
              <div className="h-64 w-full">
                {publisherData.length === 0 ? (
                  <p className="text-sm text-[#5c5a55] dark:text-[#aba59b] pt-10 text-center">
                    No publisher data available.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={publisherData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: tickColor }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" fill={barFill} radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 space-y-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
                  Publication Cadence
                </h2>
                <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">
                  Daily volume across recent published timestamps
                </p>
              </div>
              <div className="h-64 w-full">
                {timelineData.length === 0 ? (
                  <p className="text-sm text-[#5c5a55] dark:text-[#aba59b] pt-10 text-center">
                    No timeline data available.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: tickColor }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Area
                        type="monotone"
                        dataKey="stories"
                        stroke="#da4933"
                        fill="#da4933"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Top Authors Table */}
          <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
              Most Active Bylines
            </h2>
            <div className="divide-y divide-[#e4e0d8] dark:divide-[#2e2c28]">
              {topAuthors.map((author, idx) => (
                <div key={author.name} className="py-3 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#da4933] font-semibold">
                      0{idx + 1}
                    </span>
                    <span className="font-medium text-[#1f1f1f] dark:text-[#f4f1ea]">
                      {author.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#5c5a55] dark:text-[#aba59b]">
                    {author.count} {author.count === 1 ? 'story' : 'stories'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
