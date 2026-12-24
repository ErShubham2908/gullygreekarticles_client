'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import ArticleEditor from '@/components/ArticleEditor';

export default function EditArticlePage() {
  const params = useParams();
  const id = params?.id;
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading || !isAuthenticated || !id) return;
    setLoading(true);
    apiRequest(`/api/articles/by-id/${id}`)
      .then((data) => setArticle(data.article))
      .catch((err) => setError(err.message || 'Unable to load article for editing.'))
      .finally(() => setLoading(false));
  }, [authLoading, isAuthenticated, id]);

  if (authLoading || loading) {
    return <div className="py-20 text-center text-sm text-ink-muted">Loading editor…</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Sign in required</h1>
        <Link href={`/login?next=/edit/${id}`} className="btn-primary mt-5">
          Sign in
        </Link>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Cannot edit article</h1>
        <p className="mt-2 text-sm text-red-600">{error || 'Article not found.'}</p>
        <Link href="/dashboard" className="btn-outline mt-5">
          Back to My Stories
        </Link>
      </div>
    );
  }

  return <ArticleEditor mode="edit" initialArticle={article} />;
}
