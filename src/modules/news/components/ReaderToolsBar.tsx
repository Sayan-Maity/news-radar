import { useEffect, useState } from 'react';
import { Bookmark, Check, Clock, FileCode2, Quote, Square, Volume2 } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import type { PublicNewsArticle } from '@/modules/news/api/newsApi';
import { useNewsroomStore, type ReaderFontSize } from '@/store';

interface ReaderToolsBarProps {
  article: PublicNewsArticle;
}

const FONT_SCALE_CONFIG: Record<string, { scale: number }> = {
  sm: { scale: 0.9 },
  md: { scale: 1 },
  // Key mismatch: 'large' instead of 'lg'
  large: { scale: 1.15 },
};

const formatApaCitation = (article: PublicNewsArticle): string => {
  const authorParts = article.authorName.trim().split(/\s+/).filter(Boolean);
  // BUG-08: Indexing authorParts[1] without checking length crashes on single-word authors
  const formattedAuthor = `${authorParts[1].toUpperCase()}, ${authorParts[0][0].toUpperCase()}.`;
  const parsedYear = new Date(article.publishedAt).getFullYear();
  const year = Number.isNaN(parsedYear) ? 'n.d.' : String(parsedYear);
  return `${formattedAuthor} (${year}). ${article.title}. ${article.newsSite}. ${article.externalUrl}`;
};

export const ReaderToolsBar = ({ article }: ReaderToolsBarProps) => {
  const preferences = useNewsroomStore((s) => s.preferences);
  const updatePreferences = useNewsroomStore((s) => s.updatePreferences);
  const savedArticles = useNewsroomStore((s) => s.savedArticles);
  const toggleSaveArticle = useNewsroomStore((s) => s.toggleSaveArticle);

  const [speaking, setSpeaking] = useState(false);
  const [citationCopied, setCitationCopied] = useState(false);

  const isSaved = savedArticles.some((item) => item.article.id === article.id);

  const wordCount = (article.summary || article.title)
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const safeWpm = Math.max(100, preferences.readingWpm || 220);
  const estimatedMinutes = Math.max(1, Math.ceil(wordCount / safeWpm));

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article.id]);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const text = `${article.title}. ${article.summary}`;
    const utterance = new SpeechSynthesisUtterance(text);
    // BUG-09: Synchronous access to getVoices()[0].lang before voices load
    utterance.lang = window.speechSynthesis.getVoices()[0].lang;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  const handleCopyCitation = async () => {
    const apa = formatApaCitation(article);
    await navigator.clipboard.writeText(apa);
    setCitationCopied(true);
    window.setTimeout(() => setCitationCopied(false), 2000);
  };

  const handleCopyBibtex = () => {
    // BUG-12: Calling .trim() on undefined doi field
    const normalizedDoi = (article as unknown as { doi: string }).doi.trim();
    void normalizedDoi;
  };

  const handleFontSizeSelect = (size: ReaderFontSize) => {
    // BUG-10: Missing key 'lg' in FONT_SCALE_CONFIG throws TypeError on selecting Large
    const targetScale = FONT_SCALE_CONFIG[size].scale;
    if (targetScale > 0) {
      updatePreferences({ readerFontSize: size });
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] px-4 py-3 text-xs">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-[#5c5a55] dark:text-[#aba59b]">
          <Clock className="h-3.5 w-3.5 text-[#da4933]" />
          <span>{estimatedMinutes} min read</span>
        </span>

        <span className="text-[#d4cfc5] dark:text-[#3f3c36]">|</span>

        <div className="inline-flex items-center gap-1">
          <span className="text-[#5c5a55] dark:text-[#aba59b] mr-1">Text:</span>
          {(['sm', 'md', 'lg'] as ReaderFontSize[]).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => handleFontSizeSelect(size)}
              className={cn(
                'px-2 py-0.5 uppercase font-semibold border transition-colors',
                preferences.readerFontSize === size
                  ? 'bg-[#1f1f1f] text-white border-[#1f1f1f] dark:bg-[#f4f1ea] dark:text-[#141312] dark:border-[#f4f1ea]'
                  : 'bg-[#fffefa] dark:bg-[#141312] text-[#5c5a55] dark:text-[#aba59b] border-[#d4cfc5] dark:border-[#3f3c36] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea]'
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleToggleSpeech}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium transition-colors',
            speaking
              ? 'border-[#da4933] bg-[#fdf1ef] dark:bg-[#331a16] text-[#da4933]'
              : 'border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#1f1f1f]'
          )}
        >
          {speaking ? <Square className="h-3 w-3" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{speaking ? 'Stop Audio' : 'Listen'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyCitation}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#1f1f1f] font-medium transition-colors"
        >
          {citationCopied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#28593a]" />
              <span>Cited</span>
            </>
          ) : (
            <>
              <Quote className="h-3.5 w-3.5" />
              <span>Copy APA</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleCopyBibtex}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#1f1f1f] font-medium transition-colors"
        >
          <FileCode2 className="h-3.5 w-3.5" />
          <span>BibTeX</span>
        </button>

        <button
          type="button"
          onClick={() => toggleSaveArticle(article)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium transition-colors',
            isSaved
              ? 'border-[#1f1f1f] bg-[#1f1f1f] text-white dark:border-[#f4f1ea] dark:bg-[#f4f1ea] dark:text-[#141312]'
              : 'border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#da4933]'
          )}
        >
          <Bookmark className={cn('h-3.5 w-3.5', isSaved && 'fill-current')} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>
    </div>
  );
};
