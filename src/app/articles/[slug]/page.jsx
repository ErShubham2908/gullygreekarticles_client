import { notFound } from 'next/navigation';
import ArticleReaderClient from '@/components/ArticleReaderClient';
import {
  SITE_NAME,
  getSiteUrl,
  safeJsonLd,
  serverFetchJson,
  toAbsoluteImageUrl,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await serverFetchJson(`/api/articles/${encodeURIComponent(slug)}`, {
    revalidate: 30,
  });
  const article = data?.article;

  if (!article) {
    return {
      title: 'Article Not Found',
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/articles/${article.slug}`;
  const description =
    article.subtitle?.trim() ||
    String(article.body || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 160);
  const ogImage = toAbsoluteImageUrl(article.headerImage);

  return {
    title: article.title,
    description,
    keywords: article.tags || [],
    authors: article.author?.name ? [{ name: article.author.name }] : [{ name: SITE_NAME }],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: article.title,
      description,
      siteName: SITE_NAME,
      publishedTime: article.createdAt,
      modifiedTime: article.updatedAt || article.createdAt,
      authors: article.author?.name ? [article.author.name] : [SITE_NAME],
      tags: article.tags || [],
      images: ogImage
        ? [{ url: ogImage, width: 1200, height: 630, alt: article.title }]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const data = await serverFetchJson(`/api/articles/${encodeURIComponent(slug)}`, {
    revalidate: 30,
  });

  if (!data?.article) {
    notFound();
  }

  const article = data.article;
  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/articles/${article.slug}`;
  const headerImg = toAbsoluteImageUrl(article.headerImage);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description:
      article.subtitle ||
      String(article.body || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 160),
    image: headerImg ? [headerImg] : undefined,
    datePublished: article.createdAt,
    dateModified: article.updatedAt || article.createdAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    author: {
      '@type': 'Person',
      name: article.author?.name || SITE_NAME,
      url: article.author?._id ? `${siteUrl}/profile/${article.author._id}` : siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/logo.png`,
      },
    },
    keywords: (article.tags || []).join(', '),
    isAccessibleForFree: !article.isPaid,
    ...(article.isPaid
      ? {
          hasPart: {
            '@type': 'WebPageElement',
            isAccessibleForFree: false,
            cssSelector: '.paywall-protected',
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <ArticleReaderClient slug={slug} initialArticle={article} />
    </>
  );
}
