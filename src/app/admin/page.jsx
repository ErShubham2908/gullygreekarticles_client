'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved,
  faUsers,
  faNewspaper,
  faTrashCan,
  faUserPlus,
  faPlus,
  faCrown,
  faLockOpen,
  faEye,
  faHandsClapping,
} from '@fortawesome/free-solid-svg-icons';
import { apiRequest, resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatDate, roleLabel } from '@/lib/format';

export default function AdminDashboardPage() {
  const { user, isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Add User Form
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    bio: '',
  });

  // Add Article Modal Form
  const [showAddArticle, setShowAddArticle] = useState(false);
  const [newArticle, setNewArticle] = useState({
    title: '',
    subtitle: '',
    body: '',
    tags: '',
    isPaid: false,
    authorId: '',
  });
  const [newArticleHeader, setNewArticleHeader] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, usersData, articlesData] = await Promise.all([
        apiRequest('/api/admin/stats'),
        apiRequest('/api/admin/users'),
        apiRequest('/api/admin/articles'),
      ]);
      setStats(statsData.stats);
      setUsers(usersData.users || []);
      setArticles(articlesData.articles || []);
    } catch (err) {
      setError(err.message || 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || !isAdmin) {
      setLoading(false);
      return;
    }
    loadAll();
  }, [authLoading, isAuthenticated, isAdmin, loadAll]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/api/admin/users', {
        method: 'POST',
        body: newUser,
      });
      setNewUser({ name: '', email: '', password: '', role: 'user', bio: '' });
      setShowAddUser(false);
      setNotice('User added successfully.');
      toast.success(`Added user "${newUser.name}" (${newUser.role}).`, { title: 'Admin' });
      loadAll();
    } catch (err) {
      const msg = err.message || 'Failed to add user.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    setError('');
    try {
      const data = await apiRequest(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        body: { role: nextRole },
      });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      setNotice(`Updated role to ${nextRole}.`);
      toast.success(`Role updated to ${nextRole}.`, { title: 'Admin' });
    } catch (err) {
      const msg = err.message || 'Could not update role.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (
      !window.confirm(
        `Remove user "${targetUser.name}" (${targetUser.email}) and all their articles?`
      )
    ) {
      return;
    }
    setError('');
    try {
      const data = await apiRequest(`/api/admin/users/${targetUser._id}`, {
        method: 'DELETE',
      });
      setNotice(data.message);
      toast.success(data.message, { title: 'User Removed' });
      loadAll();
    } catch (err) {
      const msg = err.message || 'Could not remove user.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleCreateArticle = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!newArticleHeader) {
      setError('A compulsory header image is required to add an article.');
      return;
    }

    const fd = new FormData();
    fd.append('title', newArticle.title.trim());
    fd.append('subtitle', newArticle.subtitle.trim());
    fd.append('body', newArticle.body.trim());
    fd.append('tags', newArticle.tags);
    fd.append('isPaid', String(newArticle.isPaid));
    if (newArticle.authorId) fd.append('authorId', newArticle.authorId);
    fd.append('headerImage', newArticleHeader);

    try {
      await apiRequest('/api/admin/articles', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setShowAddArticle(false);
      setNewArticle({
        title: '',
        subtitle: '',
        body: '',
        tags: '',
        isPaid: false,
        authorId: '',
      });
      setNewArticleHeader(null);
      setNotice('Article published by admin.');
      toast.success('Article published by admin.', { title: 'Admin' });
      loadAll();
    } catch (err) {
      const msg = err.message || 'Could not create article.';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleDeleteArticle = async (article) => {
    if (!window.confirm(`Remove article "${article.title}" permanently?`)) return;
    setError('');
    try {
      const data = await apiRequest(`/api/admin/articles/${article._id}`, {
        method: 'DELETE',
      });
      setNotice(data.message);
      toast.success(data.message, { title: 'Article Removed' });
      loadAll();
    } catch (err) {
      const msg = err.message || 'Could not remove article.';
      setError(msg);
      toast.error(msg);
    }
  };

  if (authLoading || loading) {
    return <div className="py-20 text-center text-sm text-ink-muted">Loading admin panel…</div>;
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <FontAwesomeIcon icon={faShieldHalved} className="h-5 w-5" />
        </div>
        <h1 className="font-display text-3xl font-bold text-ink">Admin Access Required</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Only the platform administrator can add or remove any user or article.
        </p>
        <Link href="/login?next=/admin" className="btn-primary mt-6">
          Sign in as Admin
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl animate-fade-up px-5 py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-editorial-border pb-6 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
            <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3" />
            Admin Control Center
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white">
            Platform Management
          </h1>
          <p className="text-sm text-ink-muted dark:text-neutral-400">
            Full permission to add or remove any user or article across{' '}
            <span className="font-semibold">
              <span className="text-red-600">GullyGreek</span>{' '}
              <span className="text-green-600">Articles</span>
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('users');
              setShowAddUser((v) => !v);
            }}
            className="btn-primary"
          >
            <FontAwesomeIcon icon={faUserPlus} className="h-3.5 w-3.5" />
            Add User
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('articles');
              setShowAddArticle((v) => !v);
            }}
            className="btn-accent"
          >
            <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
            Add Article
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      {stats && (
        <div className="my-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="card-lift rounded-2xl border border-editorial-border bg-white p-5 dark:border-neutral-800 dark:bg-[#151921]">
            <p className="text-xs font-medium text-ink-muted dark:text-neutral-400">Total Users</p>
            <p className="mt-1 font-display text-3xl font-bold text-ink dark:text-white">{stats.totalUsers}</p>
            <p className="mt-1 text-xs text-ink-muted dark:text-neutral-400">
              {stats.totalSuperusers} superusers • {stats.totalAdmins} admin
            </p>
          </div>
          <div className="card-lift rounded-2xl border border-editorial-border bg-white p-5 dark:border-neutral-800 dark:bg-[#151921]">
            <p className="text-xs font-medium text-ink-muted dark:text-neutral-400">Total Articles</p>
            <p className="mt-1 font-display text-3xl font-bold text-ink dark:text-white">{stats.totalArticles}</p>
            <p className="mt-1 text-xs text-ink-muted dark:text-neutral-400">
              {stats.freeArticles} free • {stats.paidArticles} paid
            </p>
          </div>
          <div className="card-lift rounded-2xl border border-editorial-border bg-white p-5 dark:border-neutral-800 dark:bg-[#151921]">
            <p className="text-xs font-medium text-ink-muted dark:text-neutral-400">Total Views</p>
            <p className="mt-1 flex items-center gap-2 font-display text-3xl font-bold text-ink dark:text-white">
              <FontAwesomeIcon icon={faEye} className="h-5 w-5 text-editorial-accent dark:text-green-400" />
              {stats.totalViews}
            </p>
          </div>
          <div className="card-lift rounded-2xl border border-editorial-border bg-white p-5 dark:border-neutral-800 dark:bg-[#151921]">
            <p className="text-xs font-medium text-ink-muted dark:text-neutral-400">Total Claps</p>
            <p className="mt-1 flex items-center gap-2 font-display text-3xl font-bold text-ink dark:text-white">
              <FontAwesomeIcon icon={faHandsClapping} className="h-5 w-5 text-editorial-gold" />
              {stats.totalClaps}
            </p>
          </div>
        </div>
      )}

      {notice && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 flex items-center gap-6 border-b border-editorial-border">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition ${
            tab === 'users'
              ? 'border-ink text-ink'
              : 'border-transparent text-ink-muted hover:text-ink'
          }`}
        >
          <FontAwesomeIcon icon={faUsers} className="h-3.5 w-3.5" />
          Users ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('articles')}
          className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition ${
            tab === 'articles'
              ? 'border-ink text-ink'
              : 'border-transparent text-ink-muted hover:text-ink'
          }`}
        >
          <FontAwesomeIcon icon={faNewspaper} className="h-3.5 w-3.5" />
          Articles ({articles.length})
        </button>
      </div>

      {/* Add User Inline Form */}
      {showAddUser && tab === 'users' && (
        <form
          onSubmit={handleCreateUser}
          className="mb-6 grid gap-3 rounded-2xl border border-editorial-border bg-ink-soft/50 p-5 sm:grid-cols-2"
        >
          <h3 className="sm:col-span-2 text-sm font-bold text-ink">Add New User</h3>
          <input
            required
            placeholder="Full name"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email address"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Temporary password (min 6 chars)"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          />
          <select
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          >
            <option value="user">User</option>
            <option value="superuser">Superuser</option>
            <option value="admin">Admin</option>
          </select>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddUser(false)}
              className="btn-outline px-4 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary px-5 py-1.5 text-xs">
              Create User
            </button>
          </div>
        </form>
      )}

      {/* Add Article Inline Form */}
      {showAddArticle && tab === 'articles' && (
        <form
          onSubmit={handleCreateArticle}
          className="mb-6 grid gap-3 rounded-2xl border border-editorial-border bg-ink-soft/50 p-5 sm:grid-cols-2"
        >
          <h3 className="sm:col-span-2 text-sm font-bold text-ink">
            Add Article as Admin (Header photo compulsory)
          </h3>
          <input
            required
            placeholder="Article title"
            value={newArticle.title}
            onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          />
          <select
            value={newArticle.authorId}
            onChange={(e) => setNewArticle({ ...newArticle, authorId: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          >
            <option value="">Assign author: Myself ({user?.name})</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
          <input
            placeholder="Subtitle (optional)"
            value={newArticle.subtitle}
            onChange={(e) => setNewArticle({ ...newArticle, subtitle: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          />
          <input
            placeholder="Tags (comma-separated)"
            value={newArticle.tags}
            onChange={(e) => setNewArticle({ ...newArticle, tags: e.target.value })}
            className="rounded-xl border border-editorial-border bg-white px-3.5 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <div className="inline-flex rounded-full border border-editorial-border bg-white p-1">
              <button
                type="button"
                onClick={() => setNewArticle({ ...newArticle, isPaid: false })}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  !newArticle.isPaid
                    ? 'bg-emerald-600 text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Free
              </button>
              <button
                type="button"
                onClick={() => setNewArticle({ ...newArticle, isPaid: true })}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  newArticle.isPaid
                    ? 'bg-ink text-amber-300'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Paid
              </button>
            </div>
            <label className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-red-700">
              Header Photo *
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => setNewArticleHeader(e.target.files?.[0] || null)}
                className="text-xs text-ink"
              />
            </label>
          </div>
          <textarea
            required
            rows={5}
            placeholder="Write article body…"
            value={newArticle.body}
            onChange={(e) => setNewArticle({ ...newArticle, body: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-editorial-border bg-white p-3.5 text-sm"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddArticle(false)}
              className="btn-outline px-4 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn-accent px-5 py-1.5 text-xs">
              Publish Article
            </button>
          </div>
        </form>
      )}

      {/* Users Table */}
      {tab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-editorial-border bg-white dark:border-neutral-800 dark:bg-[#151921]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-editorial-border bg-ink-soft/60 text-xs uppercase tracking-wide text-ink-muted dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {users.map((u) => {
                const isSelf = u._id === user?._id;
                return (
                  <tr key={u._id} className="transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                    <td className="px-4 py-3 font-semibold text-ink dark:text-white">{u.name}</td>
                    <td className="px-4 py-3 text-ink-muted dark:text-neutral-400">{u.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="rounded-lg border border-editorial-border bg-white px-2.5 py-1 text-xs font-medium disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                      >
                        <option value="user">{roleLabel('user')}</option>
                        <option value="superuser">{roleLabel('superuser')}</option>
                        <option value="admin">{roleLabel('admin')}</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {isSelf ? (
                        <span className="text-xs text-ink-muted">Current Admin</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Articles Table */}
      {tab === 'articles' && (
        <div className="overflow-x-auto rounded-2xl border border-editorial-border bg-white dark:border-neutral-800 dark:bg-[#151921]">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-editorial-border bg-ink-soft/60 text-xs uppercase tracking-wide text-ink-muted dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
              <tr>
                <th className="px-4 py-3">Article</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Access</th>
                <th className="px-4 py-3">Stats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {articles.map((article) => (
                <tr key={article._id} className="transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {article.headerImage && (
                        <img
                          src={resolveImageUrl(article.headerImage)}
                          alt={article.title}
                          className="h-10 w-14 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <Link
                        href={`/articles/${article.slug}`}
                        className="line-clamp-1 font-serif font-bold text-ink hover:text-editorial-accent dark:text-white dark:hover:text-green-400"
                      >
                        {article.title}
                      </Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">
                    {article.author?.name || 'Unknown'}
                  </td>
                  <td className="px-4 py-3">
                    {article.isPaid ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        <FontAwesomeIcon icon={faCrown} className="h-2.5 w-2.5" />
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        <FontAwesomeIcon icon={faLockOpen} className="h-2.5 w-2.5" />
                        Free
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-muted">
                    {article.views || 0} views • {article.clapsCount || 0} claps
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(article)}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
