'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSun, faMoon } from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '@/context/ThemeContext';

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="relative flex h-9 w-16 items-center rounded-full border border-editorial-border bg-ink-soft p-1 transition-all duration-300 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:border-neutral-500"
    >
      {/* Sliding thumb */}
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
          isDark
            ? 'translate-x-7 rotate-0 bg-neutral-950 text-amber-300'
            : 'translate-x-0 rotate-180 bg-white text-amber-500'
        }`}
      >
        <FontAwesomeIcon
          icon={isDark ? faMoon : faSun}
          className="h-3.5 w-3.5 transition-transform duration-300"
        />
      </span>
      <span
        className={`pointer-events-none absolute text-[10px] transition-opacity duration-200 ${
          isDark ? 'left-2 text-amber-400/70 opacity-100' : 'right-2 text-neutral-400 opacity-100'
        }`}
      >
        <FontAwesomeIcon icon={isDark ? faSun : faMoon} className="h-2.5 w-2.5" />
      </span>
    </button>
  );
}
