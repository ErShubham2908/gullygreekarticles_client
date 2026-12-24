import { getSiteUrl, serverFetchJson } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const siteUrl = getSiteUrl();

  const staticRoutes = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ];

  const data = await serverFetchJson('/api/articles?limit=100', { revalidate: 300 });
  const articles = data?.articles || [];

  const articleRoutes = articles
    .filter((a) => a?.slug)
    .map((article) => ({
      url: `${siteUrl}/articles/${article.slug}`,
      lastModified: article.updatedAt || article.createdAt || new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

  const seenAuthors = new Set();
  const profileRoutes = [];
  for (const article of articles) {
    const authorId = article.author?._id;
    if (authorId && !seenAuthors.has(authorId)) {
      seenAuthors.add(authorId);
      profileRoutes.push({
        url: `${siteUrl}/profile/${authorId}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
      });
    }
  }

  return [...staticRoutes, ...articleRoutes, ...profileRoutes];
}
