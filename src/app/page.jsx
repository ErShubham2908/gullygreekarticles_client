import HomeFeedClient from '@/components/HomeFeedClient';
import { serverFetchJson } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [feedData, trendingData] = await Promise.all([
    serverFetchJson('/api/articles?limit=20', { revalidate: 30 }),
    serverFetchJson('/api/articles?sort=trending&limit=4', { revalidate: 60 }),
  ]);

  return (
    <HomeFeedClient
      initialArticles={feedData?.articles || []}
      initialTrending={trendingData?.articles || []}
      initialTags={feedData?.popularTags || []}
    />
  );
}
