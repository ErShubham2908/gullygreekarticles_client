'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComment, faPaperPlane, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { useToast } from '@/context/ToastContext';
import { formatDate, getInitials } from '@/lib/format';

export default function CommentSection({ articleId, slug }) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest(`/api/articles/${articleId}/comments`)
      .then((data) => {
        if (active) setComments(data.comments || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [articleId]);

  useEffect(() => {
    if (!socket) return undefined;
    const onNewComment = ({ slug: incomingSlug, comment }) => {
      if (incomingSlug !== slug) return;
      setComments((prev) => {
        if (prev.some((c) => c._id === comment._id)) return prev;
        return [comment, ...prev];
      });
    };
    socket.on('comment:new', onNewComment);
    return () => socket.off('comment:new', onNewComment);
  }, [socket, slug]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest(`/api/articles/${articleId}/comments`, {
        method: 'POST',
        body: { text: text.trim() },
      });
      setComments((prev) => {
        if (prev.some((c) => c._id === data.comment._id)) return prev;
        return [data.comment, ...prev];
      });
      setText('');
      toast.success('Response posted!');
    } catch (err) {
      const msg = err.message || 'Could not post comment.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await apiRequest(`/api/comments/${commentId}`, { method: 'DELETE' });
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.info('Response removed.');
    } catch (err) {
      toast.error(err.message || 'Could not remove response.');
    }
  };

  return (
    <section className="mt-14 border-t border-editorial-border pt-10 dark:border-neutral-800">
      <h2 className="mb-6 flex items-center gap-2 font-display text-2xl font-bold text-ink dark:text-white">
        <FontAwesomeIcon icon={faComment} className="h-5 w-5 text-editorial-accent dark:text-green-400" />
        Responses ({comments.length})
      </h2>

      {isAuthenticated ? (
        <form
          onSubmit={handlePost}
          className="mb-8 rounded-2xl border border-editorial-border bg-ink-soft/40 p-4 dark:border-neutral-800 dark:bg-[#151921]"
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Share your thoughts on this article…"
            className="w-full resize-none rounded-xl border border-editorial-border bg-white p-3 text-sm text-ink placeholder:text-neutral-400 focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-green-500"
          />
          {error && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting || !text.trim()}
              className="btn-accent px-5 py-2"
            >
              <FontAwesomeIcon icon={faPaperPlane} className="h-3.5 w-3.5" />
              {submitting ? 'Posting…' : 'Respond'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-2xl border border-editorial-border bg-ink-soft/50 px-5 py-4 text-sm text-ink-muted dark:border-neutral-800 dark:bg-[#151921] dark:text-neutral-300">
          <Link
            href={`/login?next=${encodeURIComponent(`/articles/${slug}`)}`}
            className="font-semibold text-editorial-accent hover:underline dark:text-green-400"
          >
            Sign in
          </Link>{' '}
          to join the live conversation.
        </div>
      )}

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-ink-muted dark:text-neutral-400">
            No responses yet. Start the discussion!
          </p>
        ) : (
          comments.map((comment) => {
            const canDelete = isAdmin || user?._id === comment.author?._id;
            return (
              <div
                key={comment._id}
                className="animate-fade-up rounded-2xl border border-editorial-border bg-white p-4 transition hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#151921] dark:hover:border-neutral-700"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white dark:bg-white dark:text-ink">
                      {getInitials(comment.author?.name)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink dark:text-white">
                        {comment.author?.name || 'Reader'}
                      </p>
                      <p className="text-xs text-ink-muted dark:text-neutral-400">
                        {formatDate(comment.createdAt)}
                      </p>
                    </div>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(comment._id)}
                      className="rounded-full p-2 text-ink-muted transition hover:bg-red-50 hover:text-red-600 dark:text-neutral-400 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                      aria-label="Delete comment"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink dark:text-neutral-200">
                  {comment.text}
                </p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
