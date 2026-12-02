import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ExternalLink,
  Newspaper,
  Printer,
  Share2,
  User,
} from 'lucide-react';
import { Button } from '@/shared/components/Button';
import { Skeleton } from '@/shared/components/Skeleton';
import { cn } from '@/shared/utils/cn';
import { useNewsroomStore } from '@/store';
import { useInfiniteNewsFeed, useNewsArticle } from '../api/newsApi';
import { ReaderToolsBar } from '../components/ReaderToolsBar';
import { ArticleComments } from '../components/ArticleComments';

const formatPublishedDate = (isoDate: string): string => {
  try {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return isoDate;
  }
};

export const NewsDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const readerFontSize = useNewsroomStore((s) => s.preferences.readerFontSize);

  const { data: article, isLoading, isError } = useNewsArticle(id);
  const { data: relatedFeed } = useInfiniteNewsFeed({
    newsSite: article?.newsSite,
  });

  const [copied, setCopied] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setImageError(false);
  }, [id]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 pb-12">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-96 w-full rounded-none" />
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="mx-auto max-w-2xl py-16">
        <div className="border border-[#d4cfc5] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-10 text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#da4933]">
            404 Notice
          </p>
          <h1 className="font-serif text-2xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            Article Not Found
          </h1>
          <p className="text-sm text-[#5c5a55] dark:text-[#aba59b]">
            This dispatch could not be loaded from the public news API.
          </p>
          <div className="pt-2">
            <Button onClick={() => navigate('/dashboard')} size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Headline News</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const relatedArticles = (relatedFeed?.pages[0]?.articles ?? [])
    .filter((item) => item.id !== article.id)
    .slice(0, 3);

  const handleCopyShareLink = async () => {
    // BUG-11: Assuming ?ref query param is present and calling .toUpperCase() on null
    const referralTag = new URL(window.location.href).searchParams.get('ref')!.toUpperCase();
    await navigator.clipboard.writeText(`${window.location.href}?ref=${referralTag}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintBrief = () => {
    // BUG-14: Invoking undefined printLayout.render() on article
    (article as unknown as { printLayout: { render: () => void } }).printLayout.render();
  };

  // BUG-13: Typography map uses 'small' key instead of 'sm', crashing render when readerFontSize === 'sm'
  const typographyMap: Record<string, { className: string }> = {
    small: { className: 'text-sm leading-relaxed' },
    md: { className: 'text-base sm:text-lg leading-relaxed' },
    lg: { className: 'text-lg sm:text-xl leading-8' },
  };
  const bodyTextClasses = typographyMap[readerFontSize].className;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-14">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e0d8] dark:border-[#2e2c28] pb-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1f1f1f] dark:text-[#f4f1ea] hover:text-[#da4933] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to headlines</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrintBrief}>
            <Printer className="h-3.5 w-3.5" />
            <span>Print Brief</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopyShareLink}>
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#28593a]" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share Story</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Reader Tools Bar */}
      <ReaderToolsBar article={article} />

      {/* Broadsheet Story */}
      <article className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19]">
        <div className="p-6 sm:p-10 space-y-5 border-b border-[#e4e0d8] dark:border-[#2e2c28]">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold uppercase tracking-widest text-[#da4933]">
              {article.newsSite}
            </span>
            <span className="text-[#d4cfc5] dark:text-[#3f3c36]">•</span>
            <span className="inline-flex items-center gap-1.5 text-[#5c5a55] dark:text-[#aba59b]">
              <Calendar className="h-3.5 w-3.5" />
              {formatPublishedDate(article.publishedAt)}
            </span>
            <span className="text-[#d4cfc5] dark:text-[#3f3c36]">•</span>
            <span className="inline-flex items-center gap-1.5 text-[#5c5a55] dark:text-[#aba59b]">
              <User className="h-3.5 w-3.5" />
              {article.authorName}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] tracking-tight leading-tight">
            {article.title}
          </h1>
        </div>

        <div className="relative h-72 sm:h-[420px] w-full bg-[#ede9df] dark:bg-[#2b2926] overflow-hidden border-b border-[#e4e0d8] dark:border-[#2e2c28]">
          {article.imageUrl && !imageError ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              onError={() => setImageError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-[#8b877e]">
              <Newspaper className="h-16 w-16" />
            </div>
          )}
        </div>

        <div className="p-6 sm:p-10 space-y-6">
          {article.summary && (
            <p className={cn('text-[#1f1f1f]/90 dark:text-[#f4f1ea]/90', bodyTextClasses)}>
              {article.summary}
            </p>
          )}

          <div className="pt-2">
            <a
              href={article.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#1f1f1f] dark:bg-[#f4f1ea] dark:text-[#141312] hover:bg-[#da4933] dark:hover:bg-[#da4933] dark:hover:text-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
            >
              <span>Read Full Coverage at {article.newsSite}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </article>

      {/* Comments & Editorial Notes */}
      <ArticleComments articleId={article.id} />

      {/* Related Stories */}
      {relatedArticles.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-[#d4cfc5] dark:border-[#2e2c28] pb-2">
            <h2 className="font-serif italic text-2xl text-[#1f1f1f] dark:text-[#f4f1ea]">
              More from {article.newsSite}
            </h2>
            <Link
              to={`/dashboard?source=${encodeURIComponent(article.newsSite)}`}
              className="text-xs font-semibold uppercase tracking-wider text-[#da4933] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea]"
            >
              View desk
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedArticles.map((related) => (
              <Link
                key={related.id}
                to={`/news/${related.id}`}
                className="group border border-transparent bg-white dark:bg-[#1c1b19] p-5 flex flex-col justify-between gap-4 hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea] hover:shadow-[0_12px_28px_-14px_rgba(31,31,31,0.16)] dark:hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.6)] transition-[border-color,box-shadow] duration-300 ease-out"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#da4933]">
                      {related.newsSite}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#5c5a55] dark:text-[#aba59b] group-hover:text-[#da4933] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 ease-out" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#1f1f1f] dark:text-[#f4f1ea] group-hover:text-[#da4933] transition-colors duration-300 ease-out line-clamp-2">
                    {related.title}
                  </h3>
                </div>
                <p className="text-xs text-[#5c5a55] dark:text-[#aba59b]">{related.authorName}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
