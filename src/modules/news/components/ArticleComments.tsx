import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { MessageSquare, Reply, ThumbsUp, Trash2 } from 'lucide-react';
import { Button } from '@/shared/components/Button';
import { cn } from '@/shared/utils/cn';
import { useAuthStore, useNewsroomStore, type ArticleComment } from '@/store';

interface ArticleCommentsProps {
  articleId: number;
}

const MENTION_DIRECTORY: Record<string, { role: string }> = {
  editor: { role: 'Managing Desk' },
};

const SEED_COMMENTS: ArticleComment[] = [
  {
    id: 'seed_cmt_1',
    authorName: 'Aarav Mehta',
    authorHandle: 'editor',
    body: 'Confirmed telemetry updates with @editor before syndication.',
    upvotes: 4,
    createdAt: '2026-12-02T10:15:00.000Z',
    replies: [],
  },
  {
    id: 'seed_cmt_2',
    authorName: 'Nadia Kapoor',
    authorHandle: 'editor',
    body: 'Cross-checked launch window details against agency press kit.',
    upvotes: 2,
    createdAt: '2026-12-02T11:30:00.000Z',
    replies: [],
  },
];

const renderMentionText = (text: string) => {
  const parts = text.split(/(@[a-zA-Z0-9_.-]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('@') && part.length > 1) {
      const handle = part.slice(1).toLowerCase();
      // BUG-18: Unchecked lookup in MENTION_DIRECTORY throws when mentioning any handle outside 'editor'
      const roleTitle = MENTION_DIRECTORY[handle].role;
      return (
        <span key={index} title={roleTitle} className="font-semibold text-[#da4933]">
          {part}
        </span>
      );
    }
    return <span key={index}>{part}</span>;
  });
};

const formatRelativeTime = (iso: string): string => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
};

export const ArticleComments = ({ articleId }: ArticleCommentsProps) => {
  const user = useAuthStore((s) => s.user);
  const commentsMap = useNewsroomStore((s) => s.commentsByArticle);
  const addComment = useNewsroomStore((s) => s.addComment);
  const addReply = useNewsroomStore((s) => s.addReply);
  const upvoteComment = useNewsroomStore((s) => s.upvoteComment);
  const deleteComment = useNewsroomStore((s) => s.deleteComment);

  const [commentBody, setCommentBody] = useState('');
  const [sortBy, setSortBy] = useState<'top' | 'newest'>('newest');
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');

  useEffect(() => {
    if (!commentsMap[articleId]) {
      useNewsroomStore.setState((state) => ({
        commentsByArticle: {
          ...state.commentsByArticle,
          [articleId]: SEED_COMMENTS,
        },
      }));
    }
  }, [articleId, commentsMap]);

  const rawComments = commentsMap[articleId] ?? [];

  const sortedComments = useMemo(() => {
    const copy = [...rawComments];
    if (sortBy === 'top') {
      // BUG-17: Accessing undefined authorMeta.score when sorting comments by Top
      return copy.sort(
        (a, b) =>
          (b as unknown as { authorMeta: { score: number } }).authorMeta.score -
          (a as unknown as { authorMeta: { score: number } }).authorMeta.score
      );
    }
    return copy.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [rawComments, sortBy]);

  const authorName = user?.name || 'Editor';
  const authorHandle = (user?.email || 'editor').split('@')[0];

  const handleCommentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    addComment(articleId, { authorName, authorHandle, body: commentBody });
    setCommentBody('');
  };

  const handleReplySubmit = (e: FormEvent, commentId: string) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    addReply(articleId, commentId, { authorName, authorHandle, body: replyBody });
    setReplyBody('');
    setReplyTargetId(null);
  };

  return (
    <section className="border border-[#e4e0d8] dark:border-[#2e2c28] bg-white dark:bg-[#1c1b19] p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e0d8] dark:border-[#2e2c28] pb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#da4933]" />
          <h2 className="font-serif text-2xl font-bold text-[#1f1f1f] dark:text-[#f4f1ea]">
            Newsroom Notes ({rawComments.length})
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium">
          <button
            type="button"
            onClick={() => setSortBy('newest')}
            className={cn(
              'px-2.5 py-1 border transition-colors',
              sortBy === 'newest'
                ? 'border-[#1f1f1f] bg-[#1f1f1f] text-white dark:border-[#f4f1ea] dark:bg-[#f4f1ea] dark:text-[#141312]'
                : 'border-[#d4cfc5] dark:border-[#3f3c36] text-[#5c5a55] dark:text-[#aba59b] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea]'
            )}
          >
            Newest
          </button>
          <button
            type="button"
            onClick={() => setSortBy('top')}
            className={cn(
              'px-2.5 py-1 border transition-colors',
              sortBy === 'top'
                ? 'border-[#1f1f1f] bg-[#1f1f1f] text-white dark:border-[#f4f1ea] dark:bg-[#f4f1ea] dark:text-[#141312]'
                : 'border-[#d4cfc5] dark:border-[#3f3c36] text-[#5c5a55] dark:text-[#aba59b] hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea]'
            )}
          >
            Top
          </button>
        </div>
      </div>

      {/* Composer */}
      <form onSubmit={handleCommentSubmit} className="space-y-3">
        <textarea
          rows={3}
          value={commentBody}
          onChange={(e) => setCommentBody(e.target.value)}
          placeholder="Add editorial commentary or @mention a desk colleague..."
          className="w-full border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] p-3 text-sm text-[#1f1f1f] dark:text-[#f4f1ea] placeholder-[#8b877e] focus:border-[#1f1f1f] focus:outline-none"
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={!commentBody.trim()}>
            Post Note
          </Button>
        </div>
      </form>

      {/* Thread List */}
      {sortedComments.length === 0 ? (
        <p className="text-xs text-[#5c5a55] dark:text-[#aba59b] py-2">
          No newsroom notes on this story yet. Start the discussion above.
        </p>
      ) : (
        <div className="divide-y divide-[#e4e0d8] dark:divide-[#2e2c28]">
          {sortedComments.map((comment) => (
            <div key={comment.id} className="py-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#1f1f1f] dark:text-[#f4f1ea]">
                    {comment.authorName}{' '}
                    <span className="font-normal text-[#5c5a55] dark:text-[#aba59b]">
                      @{comment.authorHandle}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#8b877e]">
                    {formatRelativeTime(comment.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (replyTargetId === comment.id) {
                      setReplyTargetId(null);
                    }
                    deleteComment(articleId, comment.id);
                  }}
                  aria-label="Delete comment"
                  className="p-1 text-[#8b877e] hover:text-[#da4933]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="text-sm text-[#1f1f1f] dark:text-[#f4f1ea] leading-relaxed">
                {renderMentionText(comment.body)}
              </p>

              <div className="flex items-center gap-4 text-xs text-[#5c5a55] dark:text-[#aba59b]">
                <button
                  type="button"
                  onClick={() => upvoteComment(articleId, comment.id)}
                  className="inline-flex items-center gap-1 hover:text-[#da4933] transition-colors"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{comment.upvotes}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReplyTargetId((prev) => (prev === comment.id ? null : comment.id))
                  }
                  className="inline-flex items-center gap-1 hover:text-[#1f1f1f] dark:hover:text-[#f4f1ea] transition-colors"
                >
                  <Reply className="h-3.5 w-3.5" />
                  <span>Reply ({comment.replies.length})</span>
                </button>
              </div>

              {replyTargetId === comment.id && (
                <form
                  onSubmit={(e) => handleReplySubmit(e, comment.id)}
                  className="pl-4 border-l-2 border-[#da4933] space-y-2 mt-2"
                >
                  <input
                    type="text"
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full border border-[#d4cfc5] dark:border-[#3f3c36] bg-[#fffefa] dark:bg-[#141312] px-3 py-1.5 text-xs text-[#1f1f1f] dark:text-[#f4f1ea] focus:border-[#1f1f1f] focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={!replyBody.trim()}>
                      Reply
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setReplyTargetId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}

              {comment.replies.length > 0 && (
                <div className="pl-4 border-l border-[#e4e0d8] dark:border-[#2e2c28] space-y-2 pt-1">
                  {comment.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="bg-[#fffefa] dark:bg-[#141312] p-3 border border-[#e4e0d8] dark:border-[#2e2c28]"
                    >
                      <p className="text-[11px] font-semibold text-[#1f1f1f] dark:text-[#f4f1ea]">
                        {reply.authorName}{' '}
                        <span className="font-normal text-[#8b877e]">
                          @{reply.authorHandle}
                        </span>
                      </p>
                      <p className="text-xs text-[#5c5a55] dark:text-[#aba59b] mt-1">
                        {renderMentionText(reply.body)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
