'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBookOpenReader,
  faHighlighter,
  faTrashCan,
  faXmark,
  faListUl,
} from '@fortawesome/free-solid-svg-icons';
import { HIGHLIGHT_COLORS, getHighlightStyle } from '@/lib/highlights';

export default function ReadModeWidget({
  readMode,
  onToggleReadMode,
  selectedColor,
  onSelectColor,
  highlights = [],
  onRemoveHighlight,
  onClearAll,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Saved Highlights Drawer */}
      {drawerOpen && (
        <div className="w-80 max-w-[calc(100vw-2.5rem)] animate-slide-down overflow-hidden rounded-2xl border border-editorial-border bg-white shadow-editorial dark:border-neutral-700 dark:bg-[#151921] dark:shadow-editorial-dark">
          <div className="flex items-center justify-between border-b border-editorial-border px-4 py-3 dark:border-neutral-800">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
              <FontAwesomeIcon icon={faHighlighter} className="h-3.5 w-3.5 text-amber-500" />
              Saved Highlights ({highlights.length})
            </span>
            <div className="flex items-center gap-2">
              {highlights.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-1 text-ink-muted hover:bg-neutral-100 hover:text-ink dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                aria-label="Close highlights list"
              >
                <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-72 divide-y divide-neutral-100 overflow-y-auto dark:divide-neutral-800">
            {highlights.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs leading-relaxed text-ink-muted dark:text-neutral-400">
                Turn on <strong>Read Mode</strong> and select any text inside the article to
                save highlights permanently until you remove them.
              </p>
            ) : (
              highlights.map((h) => {
                const style = getHighlightStyle(h.color);
                return (
                  <div
                    key={h.id}
                    className="flex items-start justify-between gap-3 px-4 py-3 transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                  >
                    <p
                      className={`line-clamp-3 flex-1 rounded px-2 py-1 font-serif text-xs leading-relaxed ${style.markClass}`}
                    >
                      “{h.text}”
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemoveHighlight(h.id)}
                      className="mt-0.5 shrink-0 rounded-full p-1.5 text-ink-muted transition hover:bg-red-50 hover:text-red-600 dark:text-neutral-400 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                      title="Remove highlight"
                      aria-label="Remove highlight"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Active Read Mode Palette Pill */}
      {readMode && (
        <div className="flex animate-scale-in items-center gap-2 rounded-full border border-editorial-border bg-white/95 px-3 py-2 shadow-editorial backdrop-blur dark:border-neutral-700 dark:bg-[#151921]/95 dark:shadow-editorial-dark">
          <span className="text-[11px] font-semibold text-ink-muted dark:text-neutral-300">
            Color:
          </span>
          {HIGHLIGHT_COLORS.map((c) => {
            const active = selectedColor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelectColor(c.id)}
                title={`${c.label} highlighter`}
                aria-label={`${c.label} highlighter`}
                className={`h-5 w-5 rounded-full border-2 transition ${c.dotClass} ${
                  active ? 'scale-125 ring-2 ring-ink ring-offset-1 dark:ring-white dark:ring-offset-[#151921]' : 'hover:scale-110'
                }`}
              />
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="ml-1 inline-flex items-center gap-1 rounded-full bg-ink-soft px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
            title="View or remove saved highlights"
          >
            <FontAwesomeIcon icon={faListUl} className="h-2.5 w-2.5" />
            {highlights.length}
          </button>
        </div>
      )}

      {/* Primary Corner Button */}
      <div className="flex items-center gap-2">
        {!readMode && highlights.length > 0 && (
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-900 shadow-editorial transition hover:-translate-y-0.5 dark:border-amber-700 dark:bg-amber-950/90 dark:text-amber-200"
            title="View saved highlights"
          >
            <FontAwesomeIcon icon={faHighlighter} className="h-3.5 w-3.5" />
            <span>{highlights.length}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleReadMode}
          className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-editorial transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 ${
            readMode
              ? 'bg-editorial-accent text-white ring-2 ring-emerald-300 dark:ring-emerald-700'
              : 'bg-ink text-white hover:bg-neutral-800 dark:bg-white dark:text-ink dark:hover:bg-neutral-200'
          }`}
          aria-pressed={readMode}
        >
          <FontAwesomeIcon
            icon={readMode ? faHighlighter : faBookOpenReader}
            className="h-4 w-4"
          />
          <span>{readMode ? 'Read Mode: ON' : 'Read Mode'}</span>
        </button>
      </div>
    </div>
  );
}
