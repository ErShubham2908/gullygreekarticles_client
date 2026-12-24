'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPenToSquare,
  faShieldHalved,
  faRightFromBracket,
  faGaugeHigh,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { getInitials } from '@/lib/format';
import NotificationBell from './NotificationBell';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, loading, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-editorial-border bg-white/90 backdrop-blur-md transition-colors duration-300 dark:border-neutral-800 dark:bg-[#0E1014]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="GullyGreek Articles logo"
              width={38}
              height={38}
              className="h-9 w-9 rounded-xl object-contain shadow-sm ring-1 ring-black/10 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 dark:ring-white/15 sm:h-10 sm:w-10"
            />
            <span className="font-display text-xl font-bold tracking-tight transition-transform duration-200 group-hover:scale-[1.02] sm:text-2xl">
              <span className="text-red-600 dark:text-red-500">GullyGreek</span>{' '}
              <span className="text-green-600 dark:text-green-500">Articles</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-ink-muted dark:text-neutral-400 md:flex">
            <Link
              href="/"
              className={`transition hover:text-ink dark:hover:text-white ${
                pathname === '/' ? 'font-medium text-ink dark:text-white' : ''
              }`}
            >
              Stories
            </Link>
            {isAuthenticated && (
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 transition hover:text-ink dark:hover:text-white ${
                  pathname === '/dashboard' ? 'font-medium text-ink dark:text-white' : ''
                }`}
              >
                <FontAwesomeIcon icon={faGaugeHigh} className="h-3.5 w-3.5" />
                My Stories
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800 transition hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60 ${
                  pathname === '/admin' ? 'ring-1 ring-amber-300 dark:ring-amber-600' : ''
                }`}
              >
                <FontAwesomeIcon icon={faShieldHalved} className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />

          {!loading && isAuthenticated ? (
            <>
              <Link
                href="/write"
                className="btn-accent px-4 py-2"
              >
                <FontAwesomeIcon icon={faPenToSquare} className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Write</span>
              </Link>

              <NotificationBell />

              <Link
                href={`/profile/${user._id}`}
                className="flex items-center gap-2 rounded-full border border-editorial-border bg-white py-1 pl-1 pr-3 text-sm transition hover:border-ink dark:border-neutral-700 dark:bg-neutral-900 dark:hover:border-neutral-400"
                title={`Profile (${user.role})`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white dark:bg-white dark:text-ink">
                  {getInitials(user.name)}
                </span>
                <span className="hidden max-w-[110px] truncate font-medium text-ink dark:text-neutral-100 sm:inline">
                  {user.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition hover:bg-neutral-100 hover:text-red-600 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-red-400"
                title="Log out"
                aria-label="Log out"
              >
                <FontAwesomeIcon icon={faRightFromBracket} className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-ink-muted transition hover:text-ink dark:text-neutral-300 dark:hover:text-white"
              >
                <FontAwesomeIcon icon={faUser} className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
              <Link href="/register" className="btn-primary px-4 py-2">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
