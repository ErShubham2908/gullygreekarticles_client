'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import ArticleEditor from '@/components/ArticleEditor';

export default function WritePage() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="py-20 text-center text-sm text-ink-muted">Loading studio…</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white">
          <FontAwesomeIcon icon={faLock} className="h-5 w-5" />
        </div>
        <h1 className="font-display text-3xl font-bold text-ink">Sign in to write</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Authors and superusers must be logged in to publish free or paid articles.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login?next=/write" className="btn-primary">
            Sign in
          </Link>
          <Link href="/register?next=/write" className="btn-outline">
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return <ArticleEditor mode="create" />;
}
