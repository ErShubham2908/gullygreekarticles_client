'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faBookmark,
  faNewspaper,
} from '@fortawesome/free-solid-svg-icons';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatDate, getInitials, roleLabel } from '@/lib/format';
import ArticleCard from '@/components/ArticleCard';

export default function ProfilePage() {
  const params = useParams();
  const id = params?.id;
  const { user, isAuthenticated, refreshUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [articles, setArticles] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [tab, setTab] = useState('articles');
  const [editingBio, setEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await apiRequest(`/api/users/${id}`);
      setProfile(data.profile);
      setArticles(data.articles || []);
      setBookmarks(data.bookmarks || []);
      setBioInput(data.profile?.bio || '');
    } catch (err) {
      setError(err.message || 'Profile not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const isSelf = user?._id === id;

  const handleFollow = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await apiRequest(`/api/users/${id}/follow`, { method: 'POST' });
      setProfile((prev) => ({
        ...prev,
        isFollowing: data.following,
        followersCount: data.followersCount,
      }));
      toast.success(data.following ? `Following ${profile.name}.` : `Unfollowed ${profile.name}.`);
    } catch (err) {
      toast.error(err.message || 'Could not update follow status.');
    }
  };

  const handleSaveBio = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/api/users/me', {
        method: 'PUT',
        body: { bio: bioInput },
      });
      setProfile((prev) => ({ ...prev, bio: data.user.bio }));
      setEditingBio(false);
      refreshUser();
      toast.success('Bio updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update bio.');
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-sm text-ink-muted">Loading profile…</div>;
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Profile unavailable</h1>
        <p className="mt-2 text-sm text-ink-muted">{error}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl animate-fade-up px-5 py-12">
      <div className="flex flex-col items-start justify-between gap-6 border-b border-editorial-border pb-8 dark:border-neutral-800 sm:flex-row sm:items-center">
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-ink font-display text-2xl font-bold text-white dark:bg-white dark:text-ink">
            {getInitials(profile.name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-ink dark:text-white">{profile.name}</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-ink-soft px-3 py-0.5 text-xs font-semibold text-ink dark:bg-neutral-800 dark:text-neutral-200">
                {profile.role === 'superuser' && (
                  <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3 text-editorial-accent" />
                )}
                {roleLabel(profile.role)}
              </span>
            </div>
            <p className="mt-1.5 max-w-xl text-sm text-ink-muted">
              {profile.bio || 'No bio added yet.'}
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              <strong>{profile.followersCount}</strong> followers •{' '}
              <strong>{profile.followingCount}</strong> following • Joined{' '}
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>

        <div>
          {isSelf ? (
            <button
              type="button"
              onClick={() => setEditingBio((v) => !v)}
              className="btn-outline px-4 py-2 text-xs"
            >
              {editingBio ? 'Cancel' : 'Edit Bio'}
            </button>
          ) : isAuthenticated ? (
            <button
              type="button"
              onClick={handleFollow}
              className={profile.isFollowing ? 'btn-outline' : 'btn-accent'}
            >
              {profile.isFollowing ? 'Following' : 'Follow'}
            </button>
          ) : null}
        </div>
      </div>

      {editingBio && isSelf && (
        <form
          onSubmit={handleSaveBio}
          className="mt-6 flex flex-col gap-3 rounded-2xl border border-editorial-border bg-ink-soft/40 p-4 sm:flex-row"
        >
          <input
            type="text"
            value={bioInput}
            onChange={(e) => setBioInput(e.target.value)}
            maxLength={300}
            placeholder="Write a short bio…"
            className="flex-1 rounded-xl border border-editorial-border bg-white px-4 py-2 text-sm focus:border-ink focus:outline-none"
          />
          <button type="submit" className="btn-primary px-5 py-2 text-xs">
            Save Bio
          </button>
        </form>
      )}

      {/* Tabs */}
      <div className="mt-6 flex items-center gap-6 border-b border-editorial-border dark:border-neutral-800">
        <button
          type="button"
          onClick={() => setTab('articles')}
          className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition ${
            tab === 'articles'
              ? 'border-ink text-ink dark:border-white dark:text-white'
              : 'border-transparent text-ink-muted hover:text-ink dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          <FontAwesomeIcon icon={faNewspaper} className="h-3.5 w-3.5" />
          Published ({articles.length})
        </button>
        {isSelf && (
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition ${
              tab === 'bookmarks'
                ? 'border-ink text-ink dark:border-white dark:text-white'
                : 'border-transparent text-ink-muted hover:text-ink dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            <FontAwesomeIcon icon={faBookmark} className="h-3.5 w-3.5" />
            Saved ({bookmarks.length})
          </button>
        )}
      </div>

      <div className="mt-2">
        {(tab === 'articles' ? articles : bookmarks).length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            {tab === 'articles' ? 'No published articles yet.' : 'No bookmarked stories yet.'}
          </p>
        ) : (
          (tab === 'articles' ? articles : bookmarks).map((article) => (
            <ArticleCard key={article._id} article={article} />
          ))
        )}
      </div>
    </div>
  );
}
