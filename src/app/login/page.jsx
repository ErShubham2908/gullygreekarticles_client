'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRightToBracket, faEnvelope, faLock } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import GoogleSignInButton from '@/components/GoogleSignInButton';

const ThreeHero = dynamic(() => import('@/components/ThreeHero'), { ssr: false });

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const nextPath = searchParams.get('next') || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.push(nextPath.startsWith('/') ? nextPath : '/');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-5xl items-center gap-10 px-5 py-12 md:grid-cols-2">
      <div className="hidden animate-fade-up overflow-hidden rounded-3xl border border-editorial-border bg-gradient-to-br from-[#FBF9F4] to-[#EFF6EF] p-8 dark:border-neutral-800 dark:from-[#151921] dark:to-[#101C16] md:block">
        <span className="text-xs font-semibold uppercase tracking-wider text-editorial-accent dark:text-green-400">
          Welcome Back
        </span>
        <h2 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white">
          Unlock full paid essays &amp; publish your own voice.
        </h2>
        <div className="mt-6 h-56">
          <ThreeHero compact />
        </div>
        <div className="mt-4 rounded-xl bg-white/80 p-3 text-xs text-ink-muted dark:bg-neutral-900/80 dark:text-neutral-300">
          <p className="font-semibold text-ink dark:text-white">Seeded Demo Accounts:</p>
          <p className="mt-1">Admin: admin@inkspire.local / Admin@12345</p>
          <p>Superuser: superuser@inkspire.local / Password@123</p>
          <p>User: maya@inkspire.local / Password@123</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md animate-scale-in rounded-3xl border border-editorial-border bg-white p-8 shadow-editorial dark:border-neutral-800 dark:bg-[#151921] dark:shadow-editorial-dark">
        <h1 className="font-display text-3xl font-bold text-ink dark:text-white">Sign in</h1>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-neutral-400">
          Continue reading paid stories and join the live community.
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6">
          <GoogleSignInButton
            label="Continue with Google"
            onSuccess={() => {
              router.push(nextPath.startsWith('/') ? nextPath : '/');
              router.refresh();
            }}
          />
          <div className="my-5 flex items-center gap-3 text-xs text-ink-muted dark:text-neutral-500">
            <span className="h-px flex-1 bg-editorial-border dark:bg-neutral-800" />
            <span>or sign in with email</span>
            <span className="h-px flex-1 bg-editorial-border dark:bg-neutral-800" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink dark:text-neutral-200">Email Address</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faEnvelope}
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted dark:text-neutral-400"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-editorial-border bg-white py-2.5 pl-10 pr-4 text-sm text-ink focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-green-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink dark:text-neutral-200">Password</label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted dark:text-neutral-400"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-editorial-border bg-white py-2.5 pl-10 pr-4 text-sm text-ink focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus:border-green-500"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <FontAwesomeIcon icon={faRightToBracket} className="h-4 w-4" />
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          New to{' '}
          <span className="font-semibold">
            <span className="text-red-600">GullyGreek</span>{' '}
            <span className="text-green-600">Articles</span>
          </span>
          ?{' '}
          <Link
            href={`/register${nextPath !== '/' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
            className="font-semibold text-editorial-accent hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
