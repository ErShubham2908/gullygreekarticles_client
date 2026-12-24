import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
import './globals.css';

import { AuthProvider } from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import Navbar from '@/components/Navbar';
import CursorAnimation from '@/components/CursorAnimation';
import { SITE_DESCRIPTION, SITE_NAME, getSiteUrl, safeJsonLd } from '@/lib/seo';

config.autoAddCss = false;

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} — Stories & Ideas Worth Reading`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'GullyGreek Articles',
    'articles',
    'essays',
    'blog platform',
    'free articles',
    'paid articles',
    'long-form writing',
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Stories & Ideas Worth Reading`,
    description: SITE_DESCRIPTION,
    images: [{ url: `${siteUrl}/logo.png`, width: 256, height: 256, alt: `${SITE_NAME} logo` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Stories & Ideas Worth Reading`,
    description: SITE_DESCRIPTION,
    images: [`${siteUrl}/logo.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem('gullygreek_theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: siteUrl,
  description: SITE_DESCRIPTION,
  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/logo.png`,
    },
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/?search={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(websiteJsonLd) }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white font-sans text-ink antialiased transition-colors duration-300 dark:bg-[#0E1014] dark:text-neutral-100">
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <SocketProvider>
                <CursorAnimation />
                <div className="flex min-h-screen flex-col">
                  <Navbar />
                  <main className="flex-1">{children}</main>
                  <footer className="border-t border-editorial-border bg-ink-soft py-10 transition-colors duration-300 dark:border-neutral-800 dark:bg-[#131720]">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm text-ink-muted dark:text-neutral-400 sm:flex-row">
                      <div className="flex items-center gap-2.5">
                        <img
                          src="/logo.png"
                          alt="GullyGreek Articles logo"
                          width={28}
                          height={28}
                          className="h-7 w-7 rounded-lg object-contain"
                        />
                        <span className="font-display text-lg font-bold">
                          <span className="text-red-600 dark:text-red-500">GullyGreek</span>{' '}
                          <span className="text-green-600 dark:text-green-500">Articles</span>
                        </span>
                        <span>•</span>
                        <span>Where thoughtful writing meets readers.</span>
                      </div>
                      <div className="flex items-center gap-5">
                        <span>Free &amp; Paid Stories</span>
                        <span>Real-time via Socket.io</span>
                        <span>© {new Date().getFullYear()}</span>
                      </div>
                    </div>
                  </footer>
                </div>
              </SocketProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
