# GullyGreek Articles — Client (`gullygreekarticles_client`)

Frontend application for **GullyGreek Articles** (`GullyGreek` in **red**, `Articles` in **green**) — a Medium-inspired editorial publishing platform built with **Next.js 15 (App Router, JavaScript)**, **React 18**, **Tailwind CSS**, **Three.js**, **FontAwesome**, **Google Fonts**, and **Socket.io Client**.

- **Repository**: https://github.com/ErShubham2908/gullygreekarticles_client
- **Branches**: `main` (default deploy branch) & `Home`
- **Backend Repo**: https://github.com/ErShubham2908/gullygreekarticles_server

---

## Features
- **Server-Side Rendering (SSR) & Full SEO**: SSR homepage (`/`) and article reader (`/articles/[slug]`), dynamic `generateMetadata`, Open Graph / Twitter Cards, `robots.txt`, dynamic `sitemap.xml`, JSON-LD `WebSite` + `Article` + paywall markup (`isAccessibleForFree: false`), and `noindex` on private/auth routes.
- **Free vs Paid 20% Paywall UI**: Guests read 100% of **Free** articles and the server-truncated **20%** preview of **Paid** articles with a fade overlay and **Login to Read Full Article** CTA (`?next=` redirect).
- **Direct Google / Gmail Sign-In**: `GoogleSignInButton` loads Google Identity Services SDK and verifies credentials against `POST /api/auth/google` on the backend.
- **Multi-Image Article Studio (`/write`, `/edit/[id]`)**: Compulsory **Header photo**, optional **Middle** & **Conclusion** photos, and optional **Extra Images Gallery**, plus simple **Free / Paid** toggle (no price/currency fields).
- **Read Mode & Persistent 4-Color Highlighter**: Bottom-right **Read Mode** button lets readers highlight article text in **Yellow, Green, Red, or Blue**, persisted per article in `localStorage` until removed.
- **Dark & Light Theme**: No-flash toggle persisted in `localStorage` (`gullygreek_theme`) with theme-reactive **Three.js** hero.
- **Theme-Specific Cursor Motion**: **Dark mode** renders a glowing neon red→green comet ribbon, firefly sparks & shockwaves; **Light mode** renders an ink halo ring, falling fountain-pen ink droplets & concentric ink ripples.
- **Animated Global Toasts**: Top-right glassmorphic notifications (`success`, `error`, `warning`, `info`) wired to auth, authoring, comments, Read Mode, admin actions, and live Socket.io events.
- **Custom Logo & Favicon**: `/public/logo.png` used in Navbar, footer, favicon, Apple icon, Open Graph defaults, and JSON-LD `Organization.logo`.

---

## Folder Structure

```text
client/
├── public/
│   └── logo.png                       # Custom red & green emblem (256x256 PNG)
├── next.config.mjs                    # Image unoptimized + remotePatterns config
├── tailwind.config.js                 # darkMode: 'class', content incl. ./src/lib/**, keyframes
├── postcss.config.mjs                 # ESM PostCSS config
├── jsconfig.json                      # `@/*` -> `./src/*`
├── .env.example
└── src/
    ├── app/
    │   ├── globals.css                # CSS variables, prose, paywall fade, .hl-dot/.hl-mark styles
    │   ├── layout.jsx                 # Root metadata, WebSite JSON-LD, theme init script, providers
    │   ├── page.jsx                   # SSR homepage (feed + trending + tags)
    │   ├── robots.js                  # Dynamic /robots.txt
    │   ├── sitemap.js                 # Dynamic /sitemap.xml from backend API
    │   ├── articles/[slug]/page.jsx   # SSR article page + generateMetadata + Article/Paywall JSON-LD
    │   ├── admin/                     # layout.jsx (noindex) + page.jsx (Control Center)
    │   ├── dashboard/                 # layout.jsx (noindex) + page.jsx (My Stories & metrics)
    │   ├── write/                     # layout.jsx (noindex) + page.jsx (New story studio)
    │   ├── edit/                      # layout.jsx (noindex) + [id]/page.jsx (Edit story)
    │   ├── login/                     # layout.jsx (noindex) + page.jsx (Email + Google Sign-In)
    │   ├── register/                  # layout.jsx (noindex) + page.jsx (Email + Google Sign-Up)
    │   └── profile/[id]/page.jsx      # Public author profile, follow, bio editor & saved bookmarks
    ├── components/                    # Reusable UI & interactive client components
    ├── context/                       # AuthContext, SocketContext, ThemeContext, ToastContext
    └── lib/                           # api.js, format.js, highlights.js, seo.js
```

---

## Complete Function, Hook & Component Reference

### Libraries (`src/lib/`)
| File | Function / Export | Purpose |
| :--- | :--- | :--- |
| `api.js` | `getApiUrl()` | Resolves backend API URL dynamically for `localhost`, LAN IPs (`192.168.x.x:5000`), and production `NEXT_PUBLIC_API_URL`. |
| `api.js` | `getStoredToken()` / `setStoredToken(token)` | Safely reads/writes JWT token in `localStorage` (`inkspire_token`). |
| `api.js` | `resolveImageUrl(path)` | Converts relative `/uploads/*` paths into full backend URLs. |
| `api.js` | `apiRequest(endpoint, options)` | Unified fetch wrapper attaching `Authorization: Bearer <token>`, `credentials: 'include'`, JSON/FormData support, and structured error throwing. |
| `format.js` | `formatDate(dateString)` | Formats ISO dates using `Intl.DateTimeFormat('en-US')`. |
| `format.js` | `getInitials(name)` | Returns 1–2 uppercase initials for avatar fallbacks. |
| `format.js` | `roleLabel(role)` | Maps `admin` → `Admin`, `superuser` → `Superuser`, `user` → `Author`. |
| `seo.js` | `getSiteUrl()` / `getServerApiUrl()` | Returns canonical site URL and internal SSR backend URL. |
| `seo.js` | `toAbsoluteImageUrl(imgPath)` | Converts header image path to absolute URL for Open Graph / JSON-LD. |
| `seo.js` | `safeJsonLd(data)` | Serializes JSON-LD safely (`<` escaped as `\u003c`). |
| `seo.js` | `serverFetchJson(path, { revalidate })` | Safe SSR fetch wrapper with Next.js cache revalidation. |
| `highlights.js` | `HIGHLIGHT_COLORS` / `getHighlightStyle(colorId)` | Defines 4 highlighter colors (`yellow`, `green`, `red`, `blue`) mapped to `.hl-dot-*` and `.hl-mark-*` CSS classes. |
| `highlights.js` | `getStorageKey(slug)` / `loadHighlights(slug)` / `saveHighlights(slug, list)` | Per-article `localStorage` persistence (`gullygreek_highlights_<slug>`). |
| `highlights.js` | `buildParagraphSegments(text, paraIndex, allHighlights)` | Safely splits paragraph strings into non-overlapping React plain-text and `<mark>` segments (no `innerHTML` mutation). |

### Context Providers (`src/context/`)
| File | Exports / Functions | Purpose |
| :--- | :--- | :--- |
| `AuthContext.jsx` | `AuthProvider` / `useAuth()` (`loadSession`, `login`, `register`, `loginWithGoogle`, `logout`, `refreshUser`) | Manages JWT session, role booleans (`isAuthenticated`, `isAdmin`, `isSuperuser`), and auth toast feedback. |
| `ThemeContext.jsx` | `ThemeProvider` / `useTheme()` (`applyTheme`, `toggleTheme`) | Syncs `'light' \| 'dark'` class on `<html>` and persists choice in `localStorage` (`gullygreek_theme`). |
| `SocketContext.jsx` | `SocketProvider` / `useSocket()` | LAN/cloud-aware Socket.io connection (`reconnectionAttempts: 10`, `reconnectionDelay: 5000`), registers `user:{id}` room, and shows live toast alerts on `notification:new` & `article:published`. |
| `ToastContext.jsx` | `ToastProvider` / `useToast()` (`showToast`, `success`, `error`, `info`, `warning`, `dismiss`) | Global animated notification queue (up to 5 visible, auto-dismiss timers, smooth slide-out). |

### Components (`src/components/`)
| File | Symbol / Handlers | Purpose |
| :--- | :--- | :--- |
| `Navbar.jsx` | `Navbar` (`handleLogout`) | Sticky header with `/logo.png`, red/green **GullyGreek Articles** wordmark, `ThemeToggle`, `NotificationBell`, Write CTA, Admin badge & Profile pill. |
| `GoogleSignInButton.jsx` | `GoogleSignInButton` | Loads Google Identity Services SDK when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is configured; posts credential token to `/api/auth/google`; shows helpful setup toast otherwise. |
| `ThemeToggle.jsx` | `ThemeToggle` | Animated sliding Sun/Moon light/dark switch. |
| `ToastContainer.jsx` | `ToastContainer` | Top-right (`top-20 right-4`) glassmorphic toast stack with shrinking progress bars & **Open →** links. |
| `NotificationBell.jsx` | `NotificationBell` (`handleToggle`) | Real-time bell notification dropdown; marks unread read on open. |
| `ThreeHero.jsx` | `ThreeHero({ compact })` | Lazy-loaded Three.js wireframe torus knot, layered cards & particles; adapts palette to Dark/Light theme & disposes WebGL resources on unmount. |
| `CursorAnimation.jsx` | `CursorAnimation` (`spawnDarkBurst`, `spawnLightBurst`, `render`) | Global `pointer-events-none` canvas with distinct Dark (neon comet + fireflies) and Light (ink halo + droplets + ripples) animations. Disabled on touch devices & reduced motion. |
| `ScrollReveal.jsx` | `ScrollReveal({ delay })` | `IntersectionObserver`-driven fade-up reveal wrapper. |
| `ReadingProgressBar.jsx` | `ReadingProgressBar` | Pinned top scroll-progress bar (`red → amber → green`). |
| `HomeFeedClient.jsx` | `HomeFeedClient` (`fetchFeed`, `handleSearchSubmit`) | Hydrates SSR homepage feed; handles `All`/`Free`/`Paid` filters, topic pills, search & live `article:published` banner. |
| `ArticleCard.jsx` | `ArticleCard` | Editorial story card with Free/Paid badge, SSR-safe Verified Superuser tooltip wrapper, hover lift & image zoom. |
| `ArticleReaderClient.jsx` | `ArticleReaderClient` (`loadArticle`, `handleClap`, `handleBookmark`, `handleFollow`, `handleDelete`, `handleTextSelection`, `handleRemoveHighlight`, `handleClearAllHighlights`) | Full reader view, JWT unlock refresh for Paid articles, live reader count/claps, image placement, Read Mode highlighter & comments. |
| `ReadModeWidget.jsx` | `ReadModeWidget` | Bottom-right floating **Read Mode** button, 4-color swatch bar (`onMouseDown` preserves selection), and saved highlights drawer. |
| `PaywallGate.jsx` | `PaywallGate` | Animated lock card beneath the 20% Paid preview with **Login to Read Full Article** & **Create Free Account** links. |
| `ArticleEditor.jsx` | `ArticleEditor` (`selectSlotFile`, `handleAddExtras`, `removeNewExtra`, `handleSubmit`) | Story studio with validation toasts, Free/Paid toggle, compulsory header + optional middle/conclusion/extra image uploads, draft/publish. |
| `ImageSlotUploader.jsx` | `ImageSlotUploader` | Reusable single-image slot card with Compulsory/Optional pill, preview, replace & remove buttons. |
| `CommentSection.jsx` | `CommentSection` (`handlePost`, `handleDelete`) | Live Socket.io comments, reply composer for logged-in users, owner/admin delete. |

### Route Pages (`src/app/`)
| Route | Rendering | SEO Index | Purpose |
| :--- | :--- | :---: | :--- |
| `/` | SSR (`page.jsx`) + `HomeFeedClient` | Index | Editorial hero, feed, filters, search, trending & topics. |
| `/articles/[slug]` | SSR (`page.jsx`) + `ArticleReaderClient` | Index | Dynamic metadata, Article/Paywall JSON-LD, 20% guest gate or full unlocked view, Read Mode. |
| `/profile/[id]` | Client | Index | Author profile, follow button, bio editor, published & saved tabs. |
| `/robots.txt` | Static (`robots.js`) | — | Crawl rules & sitemap pointer. |
| `/sitemap.xml` | Dynamic (`sitemap.js`) | — | All published articles & author profile URLs. |
| `/write`, `/edit/[id]` | Client | `noindex` | Authoring studio (auth required). |
| `/dashboard` | Client | `noindex` | Personal stories & metrics (auth required). |
| `/admin` | Client | `noindex` | Admin Control Center (admin role required). |
| `/login`, `/register` | Client | `noindex` | Email/password + direct Google Sign-In forms. |

---

## Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
API_INTERNAL_URL=http://127.0.0.1:5000

# Optional: Enable live Google / Gmail Sign-In (must match server GOOGLE_CLIENT_ID)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

---

## Local & Network Run

```powershell
npm install
npm run dev      # runs on http://localhost:3000 and http://0.0.0.0:3000 (LAN)
npm run build    # production build check
```

## Vercel Deployment
1. Import `ErShubham2908/gullygreekarticles_client` (branch **`main`**).
2. Set `NEXT_PUBLIC_SITE_URL` to your Vercel URL and `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`, `API_INTERNAL_URL` to your deployed **Render** backend URL.
3. Optionally set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` for live Google Sign-In.
