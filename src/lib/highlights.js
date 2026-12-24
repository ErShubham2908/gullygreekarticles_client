export const HIGHLIGHT_COLORS = [
  {
    id: 'yellow',
    label: 'Yellow',
    dotClass: 'hl-dot-yellow',
    markClass: 'hl-mark-yellow',
    dotHex: '#fde047',
  },
  {
    id: 'green',
    label: 'Green',
    dotClass: 'hl-dot-green',
    markClass: 'hl-mark-green',
    dotHex: '#86efac',
  },
  {
    id: 'red',
    label: 'Red',
    dotClass: 'hl-dot-red',
    markClass: 'hl-mark-red',
    dotHex: '#fca5a5',
  },
  {
    id: 'blue',
    label: 'Blue',
    dotClass: 'hl-dot-blue',
    markClass: 'hl-mark-blue',
    dotHex: '#7dd3fc',
  },
];

export function getHighlightStyle(colorId) {
  return (
    HIGHLIGHT_COLORS.find((c) => c.id === colorId) || HIGHLIGHT_COLORS[0]
  );
}

export function getStorageKey(slug) {
  return `gullygreek_highlights_${slug}`;
}

export function loadHighlights(slug) {
  if (typeof window === 'undefined' || !slug) return [];
  try {
    const raw = window.localStorage.getItem(getStorageKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHighlights(slug, list) {
  if (typeof window === 'undefined' || !slug) return;
  try {
    window.localStorage.setItem(getStorageKey(slug), JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

/**
 * Splits a plain paragraph string into safe non-overlapping text/highlight segments
 * for React rendering without mutating innerHTML.
 */
export function buildParagraphSegments(text, paraIndex, allHighlights = []) {
  const relevant = allHighlights
    .filter((h) => h.paraIndex === paraIndex && h.end > h.start)
    .map((h) => ({
      ...h,
      start: Math.max(0, Math.min(text.length, h.start)),
      end: Math.max(0, Math.min(text.length, h.end)),
    }))
    .filter((h) => h.end > h.start)
    .sort((a, b) => a.start - b.start || b.end - a.end);

  if (relevant.length === 0) {
    return [{ type: 'text', text, key: `t-${paraIndex}-0` }];
  }

  const segments = [];
  let cursor = 0;

  for (const h of relevant) {
    const start = Math.max(cursor, h.start);
    if (start >= h.end) continue;

    if (start > cursor) {
      segments.push({
        type: 'text',
        text: text.slice(cursor, start),
        key: `t-${paraIndex}-${cursor}`,
      });
    }

    segments.push({
      type: 'mark',
      text: text.slice(start, h.end),
      highlight: h,
      key: `m-${h.id}-${start}`,
    });

    cursor = h.end;
  }

  if (cursor < text.length) {
    segments.push({
      type: 'text',
      text: text.slice(cursor),
      key: `t-${paraIndex}-${cursor}`,
    });
  }

  return segments;
}
