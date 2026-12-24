export const SITE_NAME = 'GullyGreek Articles';

export const SITE_DESCRIPTION =
  'Read free long-form essays and explore previews of paid stories from independent writers and superusers on GullyGreek Articles.';

export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000'
  );
}

export function getServerApiUrl() {
  return (
    process.env.API_INTERNAL_URL?.replace(/\/$/, '') ||
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
    'http://127.0.0.1:5000'
  );
}

export function toAbsoluteImageUrl(imgPath) {
  if (!imgPath) return null;
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
    return imgPath;
  }
  const publicApi =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || getSiteUrl();
  return `${publicApi}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;
}

export function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export async function serverFetchJson(path, { revalidate = 60 } = {}) {
  try {
    const res = await fetch(`${getServerApiUrl()}${path}`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
