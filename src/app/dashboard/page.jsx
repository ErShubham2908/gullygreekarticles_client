'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPenToSquare,
  faTrashCan,
  faCrown,
  faLockOpen,
  faEye,
  faHandsClapping,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import { apiRequest, resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/lib/format';

export default function DashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMine = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/articles/me/mine');
      setArticles(data.articles || []);
    } catch (err) {
      setError(err.message || 'Could not load your articles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    loadMine();
  }, [authLoading, isAuthenticated, loadMine]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    try {
      await apiRequest(`/api/articles/${id}`, { method: 'DELETE' });
      setArticles((prev) => prev.filter((a) => a._id !== id));
      toast.success(`Deleted "${title}".`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete article.');
    }
  };

  if (authLoading || loading) {
    return <div className="py-20 text-center text-sm text-ink-muted">Loading your stories…</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Sign in to manage stories</h1>
        <Link href="/login?next=/dashboard" className="btn-primary mt-6">
          Sign in
        </Link>
      </div>
    );
  }

  const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);
  const totalClaps = articles.reduce((sum, a) => sum + (a.clapsCount || 0), 0);
  const paidCount = articles.filter((a) => a.isPaid).length;

  return (
    <div className="mx-auto max-w-5xl animate-fade-up px-5 py-10">
      <div className="flex flex-col gap-4 border-b border-editorial-border pb-6 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink dark:text-white">My Stories</h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-neutral-400">
            Signed in as <strong>{user?.name}</strong> ({user?.role})
          </p>
        </div>
        <Link href="/write" className="btn-accent">
          <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
          Write New Story
        </Link>
      </div>

      {/* Metrics */}
      <div className="my-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Articles', value: articles.length },
          { label: 'Premium Stories', value: paidCount },
          { label: 'Total Views', value: totalViews },
          { label: 'Total Claps', value: totalClaps },
        ].map((stat) => (
          <div
            key={stat.label}
            className="card-lift rounded-2xl border border-editorial-border bg-ink-soft/50 p-4 dark:border-neutral-800 dark:bg-[#151921]"
          >
            <p className="text-xs font-medium text-ink-muted dark:text-neutral-400">{stat.label}</p>
            <p className="mt-1 font-display text-3xl font-bold text-ink dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {articles.length === 0 ? (
        <div className="rounded-2xl border border-editorial-border bg-ink-soft/40 p-12 text-center">
          <p className="font-serif text-xl font-semibold text-ink">You haven’t written a story yet.</p>
          <p className="mt-2 text-sm text-ink-muted">
            Publish your first free or paid article with custom imagery today.
          </p>
          <Link href="/write" className="btn-primary mt-6">
            Start Writing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <div
              key={article._id}
              className="card-lift flex flex-col gap-4 rounded-2xl border border-editorial-border bg-white p-4 dark:border-neutral-800 dark:bg-[#151921] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                {article.headerImage && (
                  <img
                    src={resolveImageUrl(article.headerImage)}
                    alt={article.title}
                    className="h-16 w-24 shrink-0 rounded-xl object-cover"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        article.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {article.status}
                    </span>
                    {article.isPaid ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                        <FontAwesomeIcon icon={faCrown} className="h-2.5 w-2.5" />
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                        <FontAwesomeIcon icon={faLockOpen} className="h-2.5 w-2.5" />
                        Free
                      </span>
                    )}
                    <span className="text-ink-muted">{formatDate(article.createdAt)}</span>
                  </div>
                  <Link
                    href={`/articles/${article.slug}`}
                    className="mt-1 block truncate font-serif text-lg font-bold text-ink hover:text-editorial-accent dark:text-white dark:hover:text-green-400"
                  >
                    {article.title}
                  </Link>
                  <div className="mt-1 flex items-center gap-3 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <FontAwesomeIcon icon={faEye} className="h-3 w-3" /> {article.views || 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FontAwesomeIcon icon={faHandsClapping} className="h-3 w-3" />{' '}
                      {article.clapsCount || 0}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link href={`/edit/${article._id}`} className="btn-outline px-4 py-1.5 text-xs">
                  <FontAwesomeIcon icon={faPenToSquare} className="h-3 w-3" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(article._id, article.title)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                >
                  <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
