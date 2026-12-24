'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHandsClapping,
  faBookmark,
  faCrown,
  faLockOpen,
  faClock,
  faEye,
  faPenToSquare,
  faTrashCan,
  faCircleCheck,
  faUserGroup,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons';
import { apiRequest, resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { useToast } from '@/context/ToastContext';
import { formatDate, getInitials } from '@/lib/format';
import PaywallGate from '@/components/PaywallGate';
import CommentSection from '@/components/CommentSection';
import ReadingProgressBar from '@/components/ReadingProgressBar';
import ScrollReveal from '@/components/ScrollReveal';
import ReadModeWidget from '@/components/ReadModeWidget';
import {
  buildParagraphSegments,
  getHighlightStyle,
  loadHighlights,
  saveHighlights,
} from '@/lib/highlights';

export default function ArticleReaderClient({ slug, initialArticle = null }) {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();

  const [article, setArticle] = useState(initialArticle);
  const [loading, setLoading] = useState(!initialArticle);
  const [error, setError] = useState('');
  const [claps, setClaps] = useState(initialArticle?.clapsCount || 0);
  const [bookmarked, setBookmarked] = useState(Boolean(initialArticle?.hasBookmarked));
  const [following, setFollowing] = useState(Boolean(initialArticle?.isFollowingAuthor));
  const [liveReaders, setLiveReaders] = useState(1);

  // Read Mode & Persistent Text Highlighter (saved per article in localStorage)
  const [readMode, setReadMode] = useState(false);
  const [highlightColor, setHighlightColor] = useState('yellow');
  const [highlights, setHighlights] = useState([]);

  useEffect(() => {
    if (!slug) return;
    setHighlights(loadHighlights(slug));
  }, [slug]);

  const persistHighlights = useCallback(
    (next) => {
      setHighlights(next);
      saveHighlights(slug, next);
    },
    [slug]
  );

  const handleTextSelection = useCallback(() => {
    if (!readMode || typeof window === 'undefined') return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

    const selectedText = selection.toString().trim();
    if (!selectedText) return;

    const range = selection.getRangeAt(0);
    const findParaEl = (node) => {
      let cur = node?.nodeType === 1 ? node : node?.parentElement;
      while (cur) {
        if (cur.dataset && cur.dataset.paraIndex !== undefined) return cur;
        cur = cur.parentElement;
      }
      return null;
    };

    const startPara = findParaEl(range.startContainer);
    const endPara = findParaEl(range.endContainer);
    if (!startPara || !endPara || startPara !== endPara) return;

    const paraIndex = Number(startPara.dataset.paraIndex);
    const preRange = document.createRange();
    preRange.selectNodeContents(startPara);
    preRange.setEnd(range.startContainer, range.startOffset);
    const startOffset = preRange.toString().length;
    const endOffset = startOffset + range.toString().length;

    if (endOffset <= startOffset) return;

    const newHighlight = {
      id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      paraIndex,
      start: startOffset,
      end: endOffset,
      text: selectedText,
      color: highlightColor,
      createdAt: new Date().toISOString(),
    };

    persistHighlights([...highlights, newHighlight]);
    selection.removeAllRanges();
    toast.success('Text highlighted & saved!', { title: 'Read Mode' });
  }, [readMode, highlightColor, highlights, persistHighlights, toast]);

  const handleRemoveHighlight = useCallback(
    (id) => {
      persistHighlights(highlights.filter((h) => h.id !== id));
      toast.info('Highlight removed.');
    },
    [highlights, persistHighlights, toast]
  );

  const handleClearAllHighlights = useCallback(() => {
    if (window.confirm('Remove all saved highlights from this article?')) {
      persistHighlights([]);
      toast.info('All highlights cleared.');
    }
  }, [persistHighlights, toast]);

  const loadArticle = useCallback(async ({ silent = false } = {}) => {
    if (!slug) return;
    if (!silent) setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/api/articles/${slug}`);
      setArticle(data.article);
      setClaps(data.article.clapsCount || 0);
      setBookmarked(Boolean(data.article.hasBookmarked));
      setFollowing(Boolean(data.article.isFollowingAuthor));
    } catch (err) {
      if (!silent) setError(err.message || 'Article not found.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (authLoading) return;
    // Always refresh when authenticated so paid articles unlock via client JWT,
    // or when SSR did not supply initialArticle
    if (!initialArticle || isAuthenticated) {
      loadArticle({ silent: Boolean(initialArticle) });
    }
  }, [authLoading, isAuthenticated, initialArticle, loadArticle]);

  // Real-time Socket.io room for live reader count & claps
  useEffect(() => {
    if (!socket || !slug) return undefined;

    socket.emit('article:join', { slug });

    const onReaders = ({ slug: roomSlug, count }) => {
      if (roomSlug === slug) setLiveReaders(Math.max(1, count));
    };
    const onClap = ({ slug: roomSlug, clapsCount }) => {
      if (roomSlug === slug) setClaps(clapsCount);
    };

    socket.on('article:readers', onReaders);
    socket.on('article:clap', onClap);

    return () => {
      socket.emit('article:leave', { slug });
      socket.off('article:readers', onReaders);
      socket.off('article:clap', onClap);
    };
  }, [socket, slug]);

  const handleClap = async () => {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/articles/${slug}`)}`);
      return;
    }
    try {
      const data = await apiRequest(`/api/articles/${article._id}/clap`, { method: 'POST' });
      setClaps(data.clapsCount);
    } catch {
      // ignore
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/articles/${slug}`)}`);
      return;
    }
    try {
      const data = await apiRequest(`/api/articles/${article._id}/bookmark`, { method: 'POST' });
      setBookmarked(data.bookmarked);
      toast.success(data.bookmarked ? 'Saved to bookmarks.' : 'Removed from bookmarks.');
    } catch (err) {
      toast.error(err.message || 'Could not update bookmark.');
    }
  };

  const handleFollow = async () => {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/articles/${slug}`)}`);
      return;
    }
    try {
      const data = await apiRequest(`/api/users/${article.author._id}/follow`, {
        method: 'POST',
      });
      setFollowing(data.following);
      toast.success(
        data.following
          ? `Following ${article.author.name}.`
          : `Unfollowed ${article.author.name}.`
      );
    } catch (err) {
      toast.error(err.message || 'Could not update follow status.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to permanently delete this article?')) return;
    try {
      await apiRequest(`/api/articles/${article._id}`, { method: 'DELETE' });
      toast.success('Article deleted.');
      router.push('/');
    } catch (err) {
      toast.error(err.message || 'Could not delete article.');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <div className="h-12 w-3/4 animate-pulse rounded-xl bg-ink-soft dark:bg-neutral-800" />
        <div className="mt-6 h-80 w-full animate-pulse rounded-2xl bg-ink-soft dark:bg-neutral-800" />
        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-ink-soft dark:bg-neutral-800" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink dark:text-white">
          Story unavailable
        </h1>
        <p className="mt-2 text-sm text-ink-muted dark:text-neutral-400">{error}</p>
        <Link href="/" className="btn-primary mt-6">
          <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>
    );
  }

  const canManage = isAdmin || user?._id === article.author?._id;
  const paragraphs = String(article.body || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const middleIndex = Math.max(1, Math.floor(paragraphs.length / 2));

  return (
    <>
      <ReadingProgressBar />
      <article className="mx-auto max-w-3xl animate-fade-up px-5 py-10">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-muted transition hover:-translate-x-0.5 hover:text-ink dark:text-neutral-400 dark:hover:text-white"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5" />
          Back to stories
        </Link>

        {/* Access & Live Status Row */}
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          {article.isPaid ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
              <FontAwesomeIcon icon={faCrown} className="h-3 w-3 text-editorial-gold" />
              Paid
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <FontAwesomeIcon icon={faLockOpen} className="h-3 w-3" />
              Free
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-soft px-3 py-1 text-xs font-medium text-ink dark:bg-neutral-800 dark:text-neutral-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <FontAwesomeIcon icon={faUserGroup} className="h-3 w-3 text-ink-muted dark:text-neutral-400" />
            {liveReaders} reading now
          </span>
        </div>

        {/* Headline & Subtitle */}
        <h1 className="font-display text-4xl font-bold leading-tight text-ink dark:text-white sm:text-5xl">
          {article.title}
        </h1>
        {article.subtitle && (
          <p className="mt-4 font-serif text-xl leading-relaxed text-ink-muted dark:text-neutral-300">
            {article.subtitle}
          </p>
        )}

        {/* Author Header */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-editorial-border py-4 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <Link
              href={`/profile/${article.author?._id}`}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white dark:bg-white dark:text-ink"
            >
              {getInitials(article.author?.name)}
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/profile/${article.author?._id}`}
                  className="font-semibold text-ink hover:underline dark:text-white"
                >
                  {article.author?.name}
                </Link>
                {article.author?.role === 'superuser' && (
                  <span title="Verified Superuser" aria-label="Verified Superuser" className="inline-flex">
                    <FontAwesomeIcon
                      icon={faCircleCheck}
                      className="h-3.5 w-3.5 text-editorial-accent dark:text-green-400"
                    />
                  </span>
                )}
                {user?._id !== article.author?._id && (
                  <button
                    type="button"
                    onClick={handleFollow}
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold transition ${
                      following
                        ? 'bg-neutral-200 text-ink dark:bg-neutral-700 dark:text-white'
                        : 'text-editorial-accent hover:bg-emerald-50 dark:text-green-400 dark:hover:bg-emerald-950/50'
                    }`}
                  >
                    {following ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted dark:text-neutral-400">
                <time dateTime={article.createdAt}>{formatDate(article.createdAt)}</time>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <FontAwesomeIcon icon={faClock} className="h-3 w-3" />
                  {article.readTimeMinutes || 1} min read
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <FontAwesomeIcon icon={faEye} className="h-3 w-3" />
                  {article.views || 0} views
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClap}
              className="inline-flex items-center gap-1.5 rounded-full border border-editorial-border px-3.5 py-1.5 text-sm font-medium text-ink transition hover:scale-105 hover:border-ink active:scale-95 dark:border-neutral-700 dark:text-neutral-100 dark:hover:border-green-500"
            >
              <FontAwesomeIcon icon={faHandsClapping} className="h-3.5 w-3.5 text-editorial-accent dark:text-green-400" />
              {claps}
            </button>
            <button
              type="button"
              onClick={handleBookmark}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                bookmarked
                  ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink'
                  : 'border-editorial-border text-ink-muted hover:border-ink hover:text-ink dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white'
              }`}
              aria-label="Bookmark article"
            >
              <FontAwesomeIcon icon={faBookmark} className="h-3.5 w-3.5" />
            </button>

            {canManage && (
              <>
                <Link
                  href={`/edit/${article._id}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-editorial-border text-ink-muted transition hover:border-ink hover:text-ink dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white"
                  title="Edit article"
                >
                  <FontAwesomeIcon icon={faPenToSquare} className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-editorial-border text-red-600 transition hover:border-red-500 hover:bg-red-50 dark:border-neutral-700 dark:text-red-400 dark:hover:bg-red-950/50"
                  title="Delete article"
                >
                  <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* 1. Compulsory Header Image */}
        {article.headerImage && (
          <figure className="my-8 animate-scale-in overflow-hidden rounded-2xl bg-neutral-100 shadow-sm dark:bg-neutral-800">
            <img
              src={resolveImageUrl(article.headerImage)}
              alt={article.title}
              className="max-h-[500px] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
            />
          </figure>
        )}

        {/* Read Mode Status Banner */}
        {readMode && (
          <div className="mb-6 animate-slide-down rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            <strong>Read Mode is ON</strong> — select any text inside the story below to highlight
            it. Highlights stay saved even after refreshing until you remove them (click any
            highlight or open the list in the bottom-right corner).
          </div>
        )}

        {/* Body Prose + Optional Middle Image */}
        <div
          onMouseUp={handleTextSelection}
          onTouchEnd={handleTextSelection}
          className={`article-prose ${
            readMode
              ? 'cursor-text rounded-2xl bg-[#FFFEF8] p-5 ring-1 ring-amber-200/70 transition-all dark:bg-[#14171F] dark:ring-emerald-800/50 sm:p-7'
              : ''
          } ${article.isPaid ? 'paywall-protected' : ''} ${
            article.isTruncated ? 'paywall-fade-mask pb-6' : ''
          }`}
        >
          {paragraphs.map((para, idx) => {
            const segments = buildParagraphSegments(para, idx, highlights);
            return (
              <div key={idx}>
                <p data-para-index={idx}>
                  {segments.map((seg) => {
                    if (seg.type === 'text') {
                      return <span key={seg.key}>{seg.text}</span>;
                    }
                    const style = getHighlightStyle(seg.highlight.color);
                    return (
                      <mark
                        key={seg.key}
                        onClick={() => {
                          if (readMode) handleRemoveHighlight(seg.highlight.id);
                        }}
                        title={
                          readMode
                            ? 'Click to remove this highlight'
                            : 'Saved highlight (turn on Read Mode to edit/remove)'
                        }
                        className={`rounded px-0.5 transition ${style.markClass} ${
                          readMode ? 'cursor-pointer hover:opacity-75 hover:line-through' : ''
                        }`}
                      >
                        {seg.text}
                      </mark>
                    );
                  })}
                </p>

                {!article.isTruncated && article.middleImage && idx === middleIndex - 1 && (
                  <figure className="my-9 overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-800">
                    <img
                      src={resolveImageUrl(article.middleImage)}
                      alt={`Illustration inside ${article.title}`}
                      className="max-h-[460px] w-full object-cover"
                    />
                    <figcaption className="bg-ink-soft px-4 py-2 text-center font-sans text-xs text-ink-muted dark:bg-[#151921] dark:text-neutral-400">
                      Featured mid-story photograph
                    </figcaption>
                  </figure>
                )}
              </div>
            );
          })}
        </div>

        {/* 20% Server-Enforced Paywall Gate for Guests on Paid Articles */}
        {article.isTruncated && <PaywallGate article={article} />}

        {/* 3. Optional Conclusion Photo */}
        {!article.isTruncated && article.conclusionImage && (
          <ScrollReveal>
            <figure className="my-10 overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-800">
              <img
                src={resolveImageUrl(article.conclusionImage)}
                alt={`Closing visual for ${article.title}`}
                className="max-h-[460px] w-full object-cover"
              />
              <figcaption className="bg-ink-soft px-4 py-2 text-center text-xs text-ink-muted dark:bg-[#151921] dark:text-neutral-400">
                Closing photograph
              </figcaption>
            </figure>
          </ScrollReveal>
        )}

        {/* 4. Optional Extra Images Gallery */}
        {!article.isTruncated && article.extraImages?.length > 0 && (
          <ScrollReveal>
            <section className="my-10">
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-muted dark:text-neutral-400">
                More Photos From This Story
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {article.extraImages.map((img, i) => (
                  <figure
                    key={`${img}-${i}`}
                    className="overflow-hidden rounded-2xl border border-editorial-border bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800"
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`${article.title} gallery photo ${i + 1}`}
                      className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </figure>
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* Tags */}
        {article.tags?.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-ink-soft px-3.5 py-1.5 text-xs font-medium text-ink dark:bg-neutral-800 dark:text-neutral-200"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Real-time Comments */}
        {!article.isTruncated && <CommentSection articleId={article._id} slug={article.slug} />}
      </article>

      {/* Bottom-right Read Mode & Persistent Highlighter Widget */}
      <ReadModeWidget
        readMode={readMode}
        onToggleReadMode={() => {
          setReadMode((v) => {
            const next = !v;
            toast.info(
              next
                ? 'Read Mode ON — select text to highlight it.'
                : 'Read Mode OFF — highlights remain saved.',
              { title: 'Read Mode' }
            );
            return next;
          });
        }}
        selectedColor={highlightColor}
        onSelectColor={setHighlightColor}
        highlights={highlights}
        onRemoveHighlight={handleRemoveHighlight}
        onClearAll={handleClearAllHighlights}
      />
    </>
  );
}
