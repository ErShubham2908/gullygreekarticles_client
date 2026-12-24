'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faCrown, faRightToBracket, faUserPlus } from '@fortawesome/free-solid-svg-icons';

export default function PaywallGate({ article }) {
  const loginHref = `/login?next=${encodeURIComponent(`/articles/${article.slug}`)}`;
  const registerHref = `/register?next=${encodeURIComponent(`/articles/${article.slug}`)}`;

  return (
    <section className="relative mx-auto -mt-8 max-w-2xl animate-fade-up rounded-3xl border border-amber-200 bg-gradient-to-b from-white via-amber-50/40 to-amber-50 px-6 py-10 text-center shadow-editorial dark:border-amber-800/70 dark:from-[#151921] dark:via-[#1C1A16] dark:to-[#201B12] dark:shadow-editorial-dark sm:px-10">
      <div className="mx-auto mb-4 flex h-12 w-12 animate-float-slow items-center justify-center rounded-2xl bg-ink text-amber-400 shadow dark:bg-amber-400 dark:text-ink">
        <FontAwesomeIcon icon={faLock} className="h-5 w-5" />
      </div>

      <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-950/80 dark:text-amber-300">
        <FontAwesomeIcon icon={faCrown} className="h-3 w-3 text-editorial-gold" />
        <span>
          Paid Article • {article.previewPercent || 20}% Preview Shown
        </span>
      </div>

      <h3 className="font-display text-2xl font-bold text-ink dark:text-white sm:text-3xl">
        Log in to keep reading this story
      </h3>

      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted dark:text-neutral-300 sm:text-base">
        You have read the free 20% preview ({article.previewWords || 0} of{' '}
        {article.totalWords || 0} words). The remaining 80% — including all middle, conclusion,
        and gallery photos — is unlocked immediately once you sign in.
      </p>

      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href={loginHref} className="btn-primary w-full px-7 py-3 text-base sm:w-auto">
          <FontAwesomeIcon icon={faRightToBracket} className="h-4 w-4" />
          Login to Read Full Article
        </Link>
        <Link href={registerHref} className="btn-outline w-full px-6 py-3 sm:w-auto">
          <FontAwesomeIcon icon={faUserPlus} className="h-4 w-4" />
          Create Free Account
        </Link>
      </div>
    </section>
  );
}
