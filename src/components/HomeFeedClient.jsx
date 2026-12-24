'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faCrown,
  faFire,
  faBolt,
  faPenToSquare,
  faLockOpen,
  faLayerGroup,
} from '@fortawesome/free-solid-svg-icons';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import ArticleCard from '@/components/ArticleCard';
import ScrollReveal from '@/components/ScrollReveal';

const ThreeHero = dynamic(() => import('@/components/ThreeHero'), { ssr: false });

export default function HomeFeedClient({
  initialArticles = [],
  initialTrending = [],
  initialTags = [],
}) {
  const { isAuthenticated } = useAuth();
  const { socket } = useSocket();
  const hasMountedRef = useRef(false);

  const [articles, setArticles] = useState(initialArticles);
  const [trending, setTrending] = useState(initialTrending);
  const [tags, setTags] = useState(initialTags);
  const [selectedTag, setSelectedTag] = useState('');
  const [access, setAccess] = useState('all'); // all | free | paid
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(initialArticles.length === 0);
  const [error, setError] = useState('');
  const [liveBanner, setLiveBanner] = useState(null);

  const fetchFeed = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '20' });
      if (access !== 'all') params.set('access', access);
      if (selectedTag) params.set('tag', selectedTag);
      if (searchQuery) params.set('search', searchQuery);

      const data = await apiRequest(`/api/articles?${params.toString()}`);
      setArticles(data.articles || []);
      setTags(data.popularTags || []);
    } catch (err) {
      setError(
        err.message ||
          'Could not load stories. Make sure the Express server and MongoDB are running.'
      );
    } finally {
      setLoading(false);
    }
  }, [access, selectedTag, searchQuery]);

  // Skip first fetch when SSR already populated initialArticles
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (initialArticles.length > 0) return;
    }
    fetchFeed();
  }, [fetchFeed, initialArticles.length]);

  useEffect(() => {
    if (initialTrending.length > 0) return;
    apiRequest('/api/articles?sort=trending&limit=4')
      .then((data) => setTrending(data.articles || []))
      .catch(() => {});
  }, [initialTrending.length]);

  useEffect(() => {
    if (!socket) return undefined;
    const onPublished = ({ article }) => {
      if (article?.slug) {
        setLiveBanner(article);
      }
    };
    socket.on('article:published', onPublished);
    return () => socket.off('article:published', onPublished);
  }, [socket]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput.trim());
  };

  return (
    <div>
      {/* Editorial Hero with interactive Three.js canvas + ambient glows */}
      <section className="relative overflow-hidden border-b border-editorial-border bg-gradient-to-br from-[#FBF9F4] via-white to-[#F2F7F2] transition-colors duration-300 dark:border-neutral-800 dark:from-[#12151C] dark:via-[#0E1014] dark:to-[#0F1B14]">
        <div
          aria-hidden="true"
          className="hero-orb -left-16 -top-16 h-64 w-64 animate-float-slow bg-red-300 dark:bg-red-700/40"
        />
        <div
          aria-hidden="true"
          className="hero-orb -bottom-20 right-10 h-72 w-72 animate-float-slow bg-emerald-300 dark:bg-emerald-700/40"
          style={{ animationDelay: '1.5s' }}
        />

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-6 px-5 py-14 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-editorial-accent shadow-sm dark:border-emerald-800 dark:bg-neutral-900/90 dark:text-green-400">
              <FontAwesomeIcon icon={faBolt} className="h-3 w-3" />
              Editorial Publishing Platform
            </span>
            <h1
              className="mt-5 animate-fade-up font-display text-5xl font-bold leading-[1.08] tracking-tight text-ink dark:text-white sm:text-6xl"
              style={{ animationDelay: '80ms' }}
            >
              Human stories &amp; bold ideas worth your time.
            </h1>
            <p
              className="mt-5 max-w-xl animate-fade-up font-serif text-lg leading-relaxed text-ink-muted dark:text-neutral-300 sm:text-xl"
              style={{ animationDelay: '160ms' }}
            >
              Read free essays immediately without an account, explore 20% previews of paid
              stories, and publish rich multi-image articles.
            </p>
            <div
              className="mt-8 flex animate-fade-up flex-wrap items-center gap-3"
              style={{ animationDelay: '240ms' }}
            >
              <Link
                href={isAuthenticated ? '/write' : '/register'}
                className="btn-primary px-7 py-3 text-base"
              >
                <FontAwesomeIcon icon={faPenToSquare} className="h-4 w-4" />
                {isAuthenticated ? 'Write a Story' : 'Start Writing'}
              </Link>
              <a href="#feed" className="btn-outline px-6 py-3 text-base">
                Browse Articles
              </a>
            </div>
          </div>

          <div className="h-[260px] w-full animate-scale-in sm:h-[320px] lg:col-span-5 lg:h-[360px]">
            <ThreeHero />
          </div>
        </div>
      </section>

      {/* Live Socket.io notification strip */}
      {liveBanner && (
        <div className="animate-slide-down border-b border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/60">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2.5 text-sm text-emerald-900 dark:text-emerald-200">
            <span>
              <strong className="mr-1.5">New story just published:</strong>
              {liveBanner.title}
            </span>
            <div className="flex shrink-0 items-center gap-3">
              <Link href={`/articles/${liveBanner.slug}`} className="font-semibold underline">
                Read now
              </Link>
              <button
                type="button"
                onClick={() => {
                  setLiveBanner(null);
                  fetchFeed();
                }}
                className="text-xs text-emerald-700 hover:underline dark:text-emerald-300"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content & Sidebar */}
      <section id="feed" className="mx-auto grid max-w-6xl gap-12 px-5 py-12 lg:grid-cols-12">
        {/* Feed Column */}
        <div className="lg:col-span-8">
          <div className="mb-6 flex flex-col gap-4 border-b border-editorial-border pb-5 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-full border border-editorial-border bg-ink-soft p-1 dark:border-neutral-800 dark:bg-[#151921]">
              <button
                type="button"
                onClick={() => setAccess('all')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  access === 'all'
                    ? 'bg-ink text-white shadow-sm dark:bg-white dark:text-ink'
                    : 'text-ink-muted hover:text-ink dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                <FontAwesomeIcon icon={faLayerGroup} className="h-3 w-3" />
                All Stories
              </button>
              <button
                type="button"
                onClick={() => setAccess('free')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  access === 'free'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                <FontAwesomeIcon icon={faLockOpen} className="h-3 w-3" />
                Free
              </button>
              <button
                type="button"
                onClick={() => setAccess('paid')}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  access === 'paid'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                <FontAwesomeIcon icon={faCrown} className="h-3 w-3" />
                Paid
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted dark:text-neutral-400"
              />
              <input
                type="search"
                aria-label="Search articles"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search stories…"
                className="w-full rounded-full border border-editorial-border bg-white py-2 pl-9 pr-4 text-sm text-ink placeholder:text-neutral-400 transition focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-[#151921] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-green-500"
              />
            </form>
          </div>

          {selectedTag && (
            <div className="mb-4 flex animate-fade-in items-center gap-2 text-sm">
              <span className="text-ink-muted dark:text-neutral-400">Filtered by topic:</span>
              <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white dark:bg-white dark:text-ink">
                #{selectedTag}
                <button
                  type="button"
                  onClick={() => setSelectedTag('')}
                  className="opacity-70 hover:opacity-100"
                >
                  ×
                </button>
              </span>
            </div>
          )}

          {loading ? (
            <div className="space-y-6 py-8">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-editorial-border bg-ink-soft dark:border-neutral-800 dark:bg-[#151921]"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              <p className="font-semibold">Unable to load stories</p>
              <p className="mt-1">{error}</p>
            </div>
          ) : articles.length === 0 ? (
            <div className="rounded-2xl border border-editorial-border bg-ink-soft/40 p-10 text-center dark:border-neutral-800 dark:bg-[#151921]">
              <p className="font-serif text-xl font-semibold text-ink dark:text-white">
                No matching stories yet.
              </p>
              <p className="mt-2 text-sm text-ink-muted dark:text-neutral-400">
                Try clearing your filters or publish the first article on this topic.
              </p>
            </div>
          ) : (
            <div>
              {articles.map((article, idx) => (
                <ScrollReveal key={article._id} delay={Math.min(idx * 70, 350)}>
                  <ArticleCard article={article} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-8 lg:col-span-4">
          <ScrollReveal delay={80}>
            <div className="card-lift rounded-2xl border border-editorial-border bg-ink-soft/40 p-5 dark:border-neutral-800 dark:bg-[#151921]">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink dark:text-white">
                <FontAwesomeIcon icon={faFire} className="h-4 w-4 text-amber-500" />
                <span>
                  Trending on{' '}
                  <span className="text-red-600 dark:text-red-500">GullyGreek</span>{' '}
                  <span className="text-green-600 dark:text-green-500">Articles</span>
                </span>
              </h3>
              <div className="space-y-4">
                {trending.length === 0 ? (
                  <p className="text-xs text-ink-muted dark:text-neutral-400">
                    Trending picks will appear here.
                  </p>
                ) : (
                  trending.map((item, idx) => (
                    <Link
                      key={item._id}
                      href={`/articles/${item.slug}`}
                      className="group flex items-start gap-3 transition-transform duration-200 hover:translate-x-1"
                    >
                      <span className="font-display text-2xl font-bold leading-none text-neutral-300 transition-colors group-hover:text-editorial-accent dark:text-neutral-700 dark:group-hover:text-green-400">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-ink-muted dark:text-neutral-400">
                          {item.author?.name || 'Author'}
                        </p>
                        <h4 className="mt-0.5 line-clamp-2 font-serif text-sm font-bold text-ink group-hover:text-editorial-accent dark:text-neutral-100 dark:group-hover:text-green-400">
                          {item.title}
                        </h4>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={140}>
            <div>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink dark:text-white">
                Discover Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {tags.length === 0 ? (
                  <span className="text-xs text-ink-muted dark:text-neutral-400">
                    No topics yet.
                  </span>
                ) : (
                  tags.map((tag) => {
                    const active = selectedTag === tag.name;
                    return (
                      <button
                        key={tag.name}
                        type="button"
                        onClick={() => setSelectedTag(active ? '' : tag.name)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 ${
                          active
                            ? 'bg-ink text-white dark:bg-white dark:text-ink'
                            : 'bg-ink-soft text-ink hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700'
                        }`}
                      >
                        {tag.name}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={200}>
            <div className="card-lift rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-sm dark:border-amber-900/60 dark:bg-amber-950/30">
              <h3 className="flex items-center gap-2 font-semibold text-amber-950 dark:text-amber-300">
                <FontAwesomeIcon icon={faCrown} className="h-4 w-4 text-editorial-gold" />
                How Access Works
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-amber-900 dark:text-amber-200/90">
                <li>• Free articles: 100% open to everyone without signing in.</li>
                <li>• Paid articles: Guests read a server-truncated 20% preview with a Login prompt.</li>
                <li>• Writers &amp; Superusers: Mark any article as simply Free or Paid.</li>
              </ul>
            </div>
          </ScrollReveal>
        </aside>
      </section>
    </div>
  );
}
