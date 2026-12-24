'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

const STYLES = {
  success: {
    icon: faCircleCheck,
    border: 'border-emerald-200 dark:border-emerald-800',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    accent: 'bg-emerald-500/10',
  },
  error: {
    icon: faCircleExclamation,
    border: 'border-red-200 dark:border-red-800',
    iconColor: 'text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
    accent: 'bg-red-500/10',
  },
  warning: {
    icon: faTriangleExclamation,
    border: 'border-amber-200 dark:border-amber-800',
    iconColor: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
    accent: 'bg-amber-500/10',
  },
  info: {
    icon: faCircleInfo,
    border: 'border-sky-200 dark:border-sky-800',
    iconColor: 'text-sky-600 dark:text-sky-400',
    bar: 'bg-sky-500',
    accent: 'bg-sky-500/10',
  },
};

export default function ToastContainer({ toasts = [], onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 top-20 z-[60] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-3"
    >
      {toasts.map((toast) => {
        const s = STYLES[toast.type] || STYLES.info;
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto relative overflow-hidden rounded-2xl border bg-white/95 p-4 shadow-editorial backdrop-blur-md dark:bg-[#151921]/95 dark:shadow-editorial-dark ${
              s.border
            } ${toast.closing ? 'animate-toast-out' : 'animate-toast-in'}`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${s.accent} ${s.iconColor}`}
              >
                <FontAwesomeIcon icon={s.icon} className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                {toast.title && (
                  <p className="text-xs font-bold uppercase tracking-wide text-ink dark:text-white">
                    {toast.title}
                  </p>
                )}
                <p className="text-sm leading-snug text-ink dark:text-neutral-100">
                  {toast.message}
                </p>
                {toast.link && (
                  <Link
                    href={toast.link}
                    onClick={() => onDismiss(toast.id)}
                    className="mt-1.5 inline-block text-xs font-semibold text-editorial-accent hover:underline dark:text-green-400"
                  >
                    Open →
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-full p-1 text-ink-muted transition hover:bg-neutral-100 hover:text-ink dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Shrinking progress bar */}
            {toast.duration > 0 && (
              <div
                aria-hidden="true"
                className={`absolute bottom-0 left-0 right-0 h-[3px] origin-left animate-toast-bar ${s.bar}`}
                style={{ animationDuration: `${toast.duration}ms` }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
