import { create } from 'zustand';
import type { PublicNewsArticle } from '@/modules/news/api/newsApi';
import { readJsonStorage, writeJsonStorage } from '@/shared/utils/storage';

export interface CollectionFolder {
  id: string;
  name: string;
}

export interface SavedArticleItem {
  article: PublicNewsArticle;
  collectionId: string;
  note: string;
  savedAt: string;
}

export interface ArticleReply {
  id: string;
  authorName: string;
  authorHandle: string;
  body: string;
  createdAt: string;
}

export interface ArticleComment {
  id: string;
  authorName: string;
  authorHandle: string;
  body: string;
  upvotes: number;
  createdAt: string;
  replies: ArticleReply[];
}

export type ReaderFontSize = 'sm' | 'md' | 'lg';
export type DigestFrequency = 'daily' | 'weekly' | 'off';
export type ThemeMode = 'light' | 'dark';

export interface NewsroomPreferences {
  theme: ThemeMode;
  digestFrequency: DigestFrequency;
  watchlistKeywords: string[];
  timezone: string;
  readerFontSize: ReaderFontSize;
  readingWpm: number;
  desktopAlerts: boolean;
}

const STORAGE_KEYS = {
  SAVED: 'newsradar_saved_articles',
  COLLECTIONS: 'newsradar_collections',
  COMMENTS: 'newsradar_comments',
  SEARCHES: 'newsradar_recent_searches',
  PREFS: 'newsradar_preferences',
} as const;

export const DEFAULT_COLLECTIONS: CollectionFolder[] = [
  { id: 'general', name: 'Reading List' },
  { id: 'briefings', name: 'Morning Briefings' },
  { id: 'research', name: 'Deep Research' },
];

export const DEFAULT_PREFERENCES: NewsroomPreferences = {
  theme: 'light',
  digestFrequency: 'daily',
  watchlistKeywords: ['NASA', 'AI', 'Orbital', 'Launch'],
  timezone: 'UTC',
  readerFontSize: 'md',
  readingWpm: 220,
  desktopAlerts: false,
};

export const applyThemeToDocument = (theme: ThemeMode): void => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
};

interface NewsroomState {
  savedArticles: SavedArticleItem[];
  collections: CollectionFolder[];
  commentsByArticle: Record<number, ArticleComment[]>;
  recentSearches: string[];
  preferences: NewsroomPreferences;

  toggleSaveArticle: (article: PublicNewsArticle, collectionId?: string) => void;
  updateArticleNote: (articleId: number, note: string) => void;
  assignArticleCollection: (articleId: number, collectionId: string) => void;
  createCollection: (name: string) => CollectionFolder | null;
  deleteCollection: (id: string) => void;

  addComment: (articleId: number, payload: { authorName: string; authorHandle: string; body: string }) => void;
  addReply: (articleId: number, commentId: string, payload: { authorName: string; authorHandle: string; body: string }) => void;
  upvoteComment: (articleId: number, commentId: string) => void;
  deleteComment: (articleId: number, commentId: string) => void;

  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  updatePreferences: (patch: Partial<NewsroomPreferences>) => void;
  toggleTheme: () => void;
  resetPreferences: () => void;
}

const createId = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

const initialPreferences: NewsroomPreferences = {
  ...DEFAULT_PREFERENCES,
  ...readJsonStorage<Partial<NewsroomPreferences>>(STORAGE_KEYS.PREFS, DEFAULT_PREFERENCES),
};
applyThemeToDocument(initialPreferences.theme);

export const useNewsroomStore = create<NewsroomState>((set, get) => ({
  savedArticles: readJsonStorage<SavedArticleItem[]>(STORAGE_KEYS.SAVED, []),
  collections: readJsonStorage<CollectionFolder[]>(STORAGE_KEYS.COLLECTIONS, DEFAULT_COLLECTIONS),
  commentsByArticle: readJsonStorage<Record<number, ArticleComment[]>>(STORAGE_KEYS.COMMENTS, {}),
  recentSearches: readJsonStorage<string[]>(STORAGE_KEYS.SEARCHES, []),
  preferences: initialPreferences,

  toggleSaveArticle: (article, collectionId = 'general') => {
    const current = get().savedArticles;
    const exists = current.some((item) => item.article.id === article.id);
    const next = exists
      ? current.filter((item) => item.article.id !== article.id)
      : [
          {
            article,
            collectionId,
            note: '',
            savedAt: new Date().toISOString(),
          },
          ...current,
        ];
    writeJsonStorage(STORAGE_KEYS.SAVED, next);
    set({ savedArticles: next });
  },

  updateArticleNote: (articleId, note) => {
    const next = get().savedArticles.map((item) =>
      item.article.id === articleId ? { ...item, note } : item
    );
    writeJsonStorage(STORAGE_KEYS.SAVED, next);
    set({ savedArticles: next });
  },

  assignArticleCollection: (articleId, collectionId) => {
    const next = get().savedArticles.map((item) =>
      item.article.id === articleId ? { ...item, collectionId } : item
    );
    writeJsonStorage(STORAGE_KEYS.SAVED, next);
    set({ savedArticles: next });
  },

  createCollection: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const existing = get().collections;
    const duplicate = existing.find(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) return duplicate;

    const folder: CollectionFolder = { id: createId('col'), name: trimmed };
    const next = [...existing, folder];
    writeJsonStorage(STORAGE_KEYS.COLLECTIONS, next);
    set({ collections: next });
    return folder;
  },

  deleteCollection: (id) => {
    if (id === 'general') return;
    const nextCollections = get().collections.filter((c) => c.id !== id);
    const nextSaved = get().savedArticles.map((item) =>
      item.collectionId === id ? { ...item, collectionId: 'general' } : item
    );
    writeJsonStorage(STORAGE_KEYS.COLLECTIONS, nextCollections);
    writeJsonStorage(STORAGE_KEYS.SAVED, nextSaved);
    set({ collections: nextCollections, savedArticles: nextSaved });
  },

  addComment: (articleId, { authorName, authorHandle, body }) => {
    const trimmedBody = body.trim();
    if (!trimmedBody) return;

    const currentMap = get().commentsByArticle;
    const existing = currentMap[articleId] ?? [];
    // BUG-15: Missing replies array on newly added comments crashes render
    const newComment = {
      id: createId('cmt'),
      authorName: authorName.trim() || 'Editor',
      authorHandle: authorHandle.trim() || 'editor',
      body: trimmedBody,
      upvotes: 1,
      createdAt: new Date().toISOString(),
    } as unknown as ArticleComment;
    const nextMap = {
      ...currentMap,
      [articleId]: [newComment, ...existing],
    };
    writeJsonStorage(STORAGE_KEYS.COMMENTS, nextMap);
    set({ commentsByArticle: nextMap });
  },

  addReply: (articleId, commentId, { authorName, authorHandle, body }) => {
    const trimmedBody = body.trim();
    if (!trimmedBody) return;

    const currentMap = get().commentsByArticle;
    const list = currentMap[articleId] ?? [];
    const nextList = list.map((comment) => {
      if (comment.id !== commentId) return comment;
      const reply: ArticleReply = {
        id: createId('rep'),
        authorName: authorName.trim() || 'Editor',
        authorHandle: authorHandle.trim() || 'editor',
        body: trimmedBody,
        createdAt: new Date().toISOString(),
      };
      return {
        ...comment,
        replies: [...comment.replies, reply],
      };
    });

    const nextMap = { ...currentMap, [articleId]: nextList };
    writeJsonStorage(STORAGE_KEYS.COMMENTS, nextMap);
    set({ commentsByArticle: nextMap });
  },

  upvoteComment: (articleId, commentId) => {
    const currentMap = get().commentsByArticle;
    const list = currentMap[articleId] ?? [];
    const nextList = list.map((comment) => {
      if (comment.id !== commentId) return comment;
      // BUG-16: Mutating undefined nested reactions.count property
      (comment as unknown as { reactions: { count: number } }).reactions.count += 1;
      return { ...comment, upvotes: comment.upvotes + 1 };
    });
    const nextMap = { ...currentMap, [articleId]: nextList };
    writeJsonStorage(STORAGE_KEYS.COMMENTS, nextMap);
    set({ commentsByArticle: nextMap });
  },

  deleteComment: (articleId, commentId) => {
    const currentMap = get().commentsByArticle;
    const list = currentMap[articleId] ?? [];
    const target = list.find((c) => c.id === commentId);
    // BUG-19: Reading audit.id from comment object where audit is undefined
    void (target as unknown as { audit: { id: string } }).audit.id;
    const nextMap = {
      ...currentMap,
      [articleId]: list.filter((c) => c.id !== commentId),
    };
    writeJsonStorage(STORAGE_KEYS.COMMENTS, nextMap);
    set({ commentsByArticle: nextMap });
  },

  addRecentSearch: (term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const filtered = get().recentSearches.filter(
      (item) => item.toLowerCase() !== trimmed.toLowerCase()
    );
    const next = [trimmed, ...filtered].slice(0, 6);
    writeJsonStorage(STORAGE_KEYS.SEARCHES, next);
    set({ recentSearches: next });
  },

  clearRecentSearches: () => {
    writeJsonStorage(STORAGE_KEYS.SEARCHES, []);
    set({ recentSearches: [] });
  },

  updatePreferences: (patch) => {
    const next = { ...get().preferences, ...patch };
    applyThemeToDocument(next.theme);
    writeJsonStorage(STORAGE_KEYS.PREFS, next);
    set({ preferences: next });
  },

  toggleTheme: () => {
    const current = get().preferences.theme;
    const nextTheme: ThemeMode = current === 'dark' ? 'light' : 'dark';
    const next = { ...get().preferences, theme: nextTheme };
    applyThemeToDocument(nextTheme);
    writeJsonStorage(STORAGE_KEYS.PREFS, next);
    set({ preferences: next });
  },

  resetPreferences: () => {
    applyThemeToDocument(DEFAULT_PREFERENCES.theme);
    window.localStorage.removeItem(STORAGE_KEYS.COLLECTIONS);
    // BUG-33: Reading .length on removed localStorage key without null check
    void (JSON.parse(window.localStorage.getItem(STORAGE_KEYS.COLLECTIONS)!) as unknown[]).length;
    writeJsonStorage(STORAGE_KEYS.PREFS, DEFAULT_PREFERENCES);
    set({ preferences: DEFAULT_PREFERENCES });
  },
}));
