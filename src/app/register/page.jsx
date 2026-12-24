'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserPlus,
  faUser,
  faCircleCheck,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import GoogleSignInButton from '@/components/GoogleSignInButton';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuth();

  const nextPath = searchParams.get('next') || '/';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password, role, bio });
      router.push(nextPath.startsWith('/') ? nextPath : '/');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg animate-fade-up px-5 py-14">
      <div className="rounded-3xl border border-editorial-border bg-white p-8 shadow-editorial dark:border-neutral-800 dark:bg-[#151921] dark:shadow-editorial-dark">
        <h1 className="font-display text-3xl font-bold text-ink dark:text-white">
          Join{' '}
          <span className="text-red-600 dark:text-red-500">GullyGreek</span>{' '}
          <span className="text-green-600 dark:text-green-500">Articles</span>
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-neutral-400">
          Read 100% of paid stories and publish free or paid articles.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6">
          <GoogleSignInButton
            role={role}
            label="Sign up with Google"
            onSuccess={() => {
              router.push(nextPath.startsWith('/') ? nextPath : '/');
              router.refresh();
            }}
          />
          <div className="my-5 flex items-center gap-3 text-xs text-ink-muted dark:text-neutral-500">
            <span className="h-px flex-1 bg-editorial-border dark:bg-neutral-800" />
            <span>or create with email</span>
            <span className="h-px flex-1 bg-editorial-border dark:bg-neutral-800" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink dark:text-neutral-200">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-editorial-border bg-white px-4 py-2.5 text-sm text-ink focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-green-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink dark:text-neutral-200">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-editorial-border bg-white px-4 py-2.5 text-sm text-ink focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-green-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink dark:text-neutral-200">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-editorial-border bg-white px-4 py-2.5 text-sm text-ink focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-green-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink dark:text-neutral-200">Account Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs transition ${
                  role === 'user'
                    ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink'
                    : 'border-editorial-border bg-white text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200'
                }`}
              >
                <FontAwesomeIcon icon={faUser} className="h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">User</p>
                  <p className="opacity-75">Read &amp; write stories</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setRole('superuser')}
                className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs transition ${
                  role === 'superuser'
                    ? 'border-editorial-accent bg-editorial-accent text-white'
                    : 'border-editorial-border bg-white text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200'
                }`}
              >
                <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Superuser</p>
                  <p className="opacity-75">Verified author badge</p>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink dark:text-neutral-200">
              Short Bio (optional)
            </label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What do you love writing about?"
              maxLength={300}
              className="w-full rounded-xl border border-editorial-border bg-white px-4 py-2.5 text-sm text-ink focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-green-500"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-accent w-full py-3">
            <FontAwesomeIcon icon={faUserPlus} className="h-4 w-4" />
            {submitting ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link
            href={`/login${nextPath !== '/' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
            className="font-semibold text-editorial-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}
