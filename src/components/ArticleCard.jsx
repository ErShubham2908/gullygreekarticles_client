'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCrown,
  faLockOpen,
  faEye,
  faHandsClapping,
  faClock,
  faCircleCheck,
} from '@fortawesome/free-solid-svg-icons';
import { resolveImageUrl } from '@/lib/api';
import { formatDate, getInitials } from '@/lib/format';

export default function ArticleCard({ article }) {
  const imageSrc = resolveImageUrl(article.headerImage);
  const author = article.author || {};

  return (
    <article className="group flex flex-col gap-5 rounded-2xl border-b border-editorial-border px-2 py-7 transition-all duration-300 hover:bg-ink-soft/70 hover:px-4 dark:border-neutral-800 dark:hover:bg-[#151921] sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted dark:text-neutral-400">
          <Link
            href={author._id ? `/profile/${author._id}` : '#'}
            className="flex items-center gap-2 font-medium text-ink hover:underline dark:text-neutral-200"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-[10px] font-semibold text-white transition-transform duration-300 group-hover:scale-110 dark:bg-white dark:text-ink">
              {getInitials(author.name)}
            </span>
            <span>{author.name || 'GullyGreek Articles Author'}</span>
            {author.role === 'superuser' && (
              <span title="Verified Superuser" aria-label="Verified Superuser" className="inline-flex">
                <FontAwesomeIcon
                  icon={faCircleCheck}
                  className="h-3 w-3 text-editorial-accent dark:text-green-400"
                />
              </span>
            )}
          </Link>
          <span>•</span>
          <span>{formatDate(article.createdAt)}</span>
          {article.isPaid ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
              <FontAwesomeIcon icon={faCrown} className="h-2.5 w-2.5 text-editorial-gold" />
              Paid
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <FontAwesomeIcon icon={faLockOpen} className="h-2.5 w-2.5" />
              Free
            </span>
          )}
        </div>

        <Link href={`/articles/${article.slug}`} className="block">
          <h2 className="font-serif text-xl font-bold leading-snug text-ink transition-colors duration-200 group-hover:text-editorial-accent dark:text-white dark:group-hover:text-green-400 sm:text-2xl">
            {article.title}
          </h2>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted dark:text-neutral-400 sm:text-[15px]">
            {article.subtitle || article.excerpt}
          </p>
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-ink-muted dark:text-neutral-400">
          {article.tags?.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-ink-soft px-2.5 py-1 font-medium text-ink transition group-hover:bg-white dark:bg-neutral-800 dark:text-neutral-200 dark:group-hover:bg-neutral-700"
            >
              #{tag}
            </span>
          ))}
          <span className="inline-flex items-center gap-1">
            <FontAwesomeIcon icon={faClock} className="h-3 w-3" />
            {article.readTimeMinutes || 1} min read
          </span>
          <span className="inline-flex items-center gap-1">
            <FontAwesomeIcon icon={faHandsClapping} className="h-3 w-3" />
            {article.clapsCount || 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <FontAwesomeIcon icon={faEye} className="h-3 w-3" />
            {article.views || 0}
          </span>
        </div>
      </div>

      {imageSrc && (
        <Link
          href={`/articles/${article.slug}`}
          className="block h-44 w-full shrink-0 overflow-hidden rounded-xl bg-neutral-100 shadow-sm transition-shadow duration-300 group-hover:shadow-md dark:bg-neutral-800 sm:h-32 sm:w-48"
        >
          <img
            src={imageSrc}
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        </Link>
      )}
    </article>
  );
}
