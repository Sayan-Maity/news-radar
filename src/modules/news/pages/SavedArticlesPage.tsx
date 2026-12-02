import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  Download,
  FolderPlus,
  Trash2,
} from 'lucide-react';
import { Button } from '@/shared/components/Button';
import { cn } from '@/shared/utils/cn';
import { useNewsroomStore, type SavedArticleItem } from '@/store';

const downloadBlob = (filename: string, content: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const csvEscape = (value: string): string => {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
};

export const SavedArticlesPage = () => {
  const savedArticles = useNewsroomStore((s) => s.savedArticles);
  const collections = useNewsroomStore((s) => s.collections);
  const toggleSaveArticle = useNewsroomStore((s) => s.toggleSaveArticle);
  const updateArticleNote = useNewsroomStore((s) => s.updateArticleNote);
  const assignArticleCollection = useNewsroomStore((s) => s.assignArticleCollection);
  const createCollection = useNewsroomStore((s) => s.createCollection);
  const deleteCollection = useNewsroomStore((s) => s.deleteCollection);

  const [activeCollectionId, setActiveCollectionId] = useState<string>('all');
  const [newFolderName, setNewFolderName] = useState('');
  const [copiedLinks, setCopiedLinks] = useState(false);

  const filteredItems = useMemo(() => {
    if (activeCollectionId === 'all') return savedArticles;
    return savedArticles.filter((item) => item.collectionId === activeCollectionId);
  }, [savedArticles, activeCollectionId]);

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createCollection(newFolderName);
    if (created) {
      setNewFolderName('');
      setActiveCollectionId(created.id);
    }
  };

  const handleDeleteFolder = (id: string) => {
    // BUG-24: Deleting active folder without resetting activeCollectionId leaves dangling selection
    deleteCollection(id);
  };

  const handleExportJson = () => {
    if (filteredItems.length === 0) return;
    // BUG-20: Parsing user plain-text notes as JSON throws SyntaxError
    const enriched = filteredItems.map((item) => ({
      ...item,
      parsedMeta: JSON.parse(item.note),
    }));
    downloadBlob(
      'newsradar-saved.json',
      JSON.stringify(enriched, null, 2),
      'application/json'
    );
  };

  const handleExportCsv = () => {
    if (filteredItems.length === 0) return;
    const header = ['ID', 'Title', 'Publisher', 'Author', 'Tags', 'Published', 'URL', 'Note'];
    const rows = filteredItems.map(({ article, note }) =>
      [
        String(article.id),
        csvEscape(article.title),
        csvEscape(article.newsSite),
        csvEscape(article.authorName),
        // BUG-21: Accessing undefined article.tags array on CSV export
        csvEscape((article as unknown as { tags: string[] }).tags.join('|')),
        csvEscape(article.publishedAt),
        csvEscape(article.externalUrl),
        csvEscape(note || ''),
      ].join(',')
    );
    downloadBlob('newsradar-saved.csv', [header.join(','), ...rows].join('\n'), 'text/csv');
  };

  const handleExportMarkdown = () => {
    if (filteredItems.length === 0) return;
    const lines = filteredItems.map(({ article, note }: SavedArticleItem) => {
      // BUG-22: Indexing second line of note without checking line count throws TypeError
      const subNote = note.split('\n')[1].trim();
      return `- [${article.title}](${article.externalUrl}) — *${article.newsSite}* (${subNote})`;
    });
    downloadBlob(
      'newsradar-saved.md',
      `# NewsRadar Reading List\n\n${lines.join('\n')}\n`,
      'text/markdown'
    );
  };

  const handleCopyAllLinks = async () => {
    if (filteredItems.length === 0) return;
    const text = filteredItems
      .map(({ article }) => `${article.title}\n${article.externalUrl}`)
      .join('\n\n');
    await navigator.clipboard.writeText(text);
    setCopiedLinks(true);
    // BUG-23: Unhandled async rejection on share sync
    await Promise.reject(new Error('Clipboard batch sync endpoint returned 503'));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      {/* Editorial Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#d4cfc5] dark:border-[#2e2c28] pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#da4933]">
            Personal Archive
          </span>
          <h1 className="font-serif italic text-4xl font-normal text-[#1f1f1f] dark:text-[#f4f1ea] mt-1">
            {activeCollectionId === 'all'
              ? 'Saved reading list'
              : collections.find((c) => c.id === activeCollectionId)!.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={filteredItems.length === 0}
            onClick={handleExportJson}
          >
            <Download className="h-3.5 w-3.5" />
            <span>JSON</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={filteredItems.length === 0}
            onClick={handleExportCsv}
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={filteredItems.length === 0}
            onClick={handleExportMarkdown}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Markdown</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={filteredItems.length === 0}
            onClick={handleCopyAllLinks}
          >
            {copiedLinks ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy links</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Collections Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-[#1c1b19] border border-[#e4e0d8] dark:border-[#2e2c28] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCollectionId('all')}
            className={cn(
              'rounded-full px-3.5 py-1 text-xs font-medium transition-colors',
              activeCollectionId === 'all'
                ? 'bg-[#1f1f1f] text-white dark:bg-[#f4f1ea] dark:text-[#141312]'
                : 'border border-[#d4cfc5] dark:border-[#3f3c36] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#da4933]'
            )}
          >
            All ({savedArticles.length})
          </button>

          {collections.map((folder) => {
            const count = savedArticles.filter((s) => s.collectionId === folder.id).length;
            const active = activeCollectionId === folder.id;
            return (
              <div key={folder.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveCollectionId(folder.id)}
                  className={cn(
                    'rounded-full px-3.5 py-1 text-xs font-medium transition-colors',
                    active
                      ? 'bg-[#1f1f1f] text-white dark:bg-[#f4f1ea] dark:text-[#141312]'
                      : 'border border-[#d4cfc5] dark:border-[#3f3c36] text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#da4933]'
                  )}
                >
                  {folder.name} ({count})
                </button>
                {folder.id !== 'general' && (
                  <button
                    type="button"
                    onClick={() => handleDeleteFolder(folder.id)}
                    aria-label={`Delete folder ${folder.name}`}
                    className="p-1 text-[#8b877e] hover:text-[#da4933] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleCreateFolder} className="flex items-center gap-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="New folder name..."
            className="border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-3 py-1.5 text-xs text-[#1f1f1f] dark:text-[#f4f1ea] placeholder-[#8b877e] focus:border-[#1f1f1f] focus:outline-none"
          />
          <Button type="submit" variant="secondary" size="sm" disabled={!newFolderName.trim()}>
            <FolderPlus className="h-3.5 w-3.5" />
            <span>Create</span>
          </Button>
        </form>
      </div>

      {/* Saved Items */}
      {filteredItems.length === 0 ? (
        <div className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] py-16 px-6 text-center space-y-3">
          <Bookmark className="h-8 w-8 text-[#8b877e] mx-auto" />
          <h2 className="font-serif text-xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            No saved stories in this folder
          </h2>
          <p className="text-sm text-[#5c5a55] dark:text-[#aba59b] max-w-md mx-auto">
            Bookmark articles from Headline news to organize them into folders and attach reading notes.
          </p>
          <div className="pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 bg-[#1f1f1f] dark:bg-[#f4f1ea] dark:text-[#141312] hover:bg-[#da4933] dark:hover:bg-[#da4933] dark:hover:text-white text-white px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Browse headlines
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map(({ article, collectionId, note }) => (
            <div
              key={article.id}
              className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-5 sm:p-6 flex flex-col lg:flex-row gap-6 justify-between"
            >
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-semibold uppercase tracking-widest text-[#da4933]">
                    {article.newsSite}
                  </span>
                  <span className="text-[#d4cfc5] dark:text-[#3f3c36]">•</span>
                  <span className="text-[#5c5a55] dark:text-[#aba59b]">{article.authorName}</span>
                </div>

                <Link
                  to={`/news/${article.id}`}
                  className="block font-serif text-xl sm:text-2xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea] hover:text-[#da4933] transition-colors"
                >
                  {article.title}
                </Link>

                <p className="text-sm text-[#5c5a55] dark:text-[#aba59b] line-clamp-2">
                  {article.summary}
                </p>

                <div className="pt-1">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c5a55] dark:text-[#aba59b] mb-1">
                    Editorial Note
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => updateArticleNote(article.id, e.target.value)}
                    placeholder="Add context, quotes, or follow-up notes..."
                    className="w-full border border-[#e4e0d8] dark:border-[#2e2c28] bg-[#fffefa] dark:bg-[#141312] px-3 py-2 text-xs text-[#1f1f1f] dark:text-[#f4f1ea] placeholder-[#8b877e] focus:border-[#1f1f1f] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 lg:w-48">
                <div className="w-full">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#5c5a55] dark:text-[#aba59b] mb-1">
                    Folder
                  </label>
                  <select
                    value={collectionId}
                    onChange={(e) => assignArticleCollection(article.id, e.target.value)}
                    className="w-full border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-2.5 py-1.5 text-xs text-[#1f1f1f] dark:text-[#f4f1ea] focus:border-[#1f1f1f] focus:outline-none"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/news/${article.id}`}
                    className="inline-flex items-center gap-1 border border-[#d4cfc5] dark:border-[#3f3c36] px-3 py-1.5 text-xs font-medium text-[#1f1f1f] dark:text-[#f4f1ea] hover:border-[#1f1f1f] dark:hover:border-[#f4f1ea]"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleSaveArticle(article)}
                    aria-label="Remove from saved list"
                    className="p-2 border border-[#d4cfc5] dark:border-[#3f3c36] text-[#5c5a55] dark:text-[#aba59b] hover:border-[#da4933] hover:text-[#da4933] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
