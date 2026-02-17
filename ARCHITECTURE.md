# Architecture

> Technical architecture reference for the Next.js + PayloadCMS Starter Kit.
> For coding standards and AI development context, see `AGENTS.md`.

---

## System Architecture

```
                                    +-------------------+
                                    |     Vercel CDN    |
                                    |  (Edge Network)   |
                                    +--------+----------+
                                             |
                                    +--------v----------+
                                    |   Next.js 16      |
                                    |   App Router      |
                                    |   React 19        |
                                    +--------+----------+
                                             |
                        +--------------------+--------------------+
                        |                                         |
               +--------v----------+                    +---------v---------+
               |  (frontend)       |                    |  (payload)        |
               |  Public Routes    |                    |  Admin Panel      |
               |  [locale] segment |                    |  REST API         |
               +--------+----------+                    +---------+---------+
                        |                                         |
                        +--------------------+--------------------+
                                             |
                                    +--------v----------+
                                    |  PayloadCMS 3     |
                                    |  (Next.js Plugin) |
                                    +--------+----------+
                                             |
                        +--------------------+--------------------+
                        |                                         |
               +--------v----------+                    +---------v---------+
               | PostgreSQL 16     |                    | Vercel Blob       |
               | (Database)        |                    | (Media Storage)   |
               +-------------------+                    +-------------------+
```

### Key Decisions

1. **PayloadCMS runs INSIDE Next.js** — Single deployment via `withPayload()` plugin. No separate CMS server.
2. **App Router only** — No Pages Router. React Server Components first.
3. **Route Groups** — `(frontend)` for public site, `(payload)` for admin panel.
4. **Server Components by default** — Client components only when needed for interactivity, animations, or browser APIs.
5. **Edge-compatible** — Frontend routes can run on edge where possible.

---

## Component Hierarchy

```
Providers (root layout)
+-- NuqsAdapter (URL state)
+-- NextIntlClientProvider (i18n)
+-- ThemeProvider (next-themes)
+-- MotionProvider (LazyMotion)
    +-- Layout Components
    |   +-- Header (Server + Client interactivity)
    |   +-- Footer (Server Component)
    |   +-- Breadcrumbs (Server Component)
    +-- Page Components
    |   +-- Hero sections
    |   +-- Content blocks (from PayloadCMS)
    |   +-- Feature grids
    +-- UI Components (shadcn/ui)
    +-- Form Components
    +-- Motion Components (FadeIn, SlideIn, StaggerChildren)
```

### Server vs Client Strategy

| Component Type    | Rendering       | Reason                                    |
| ----------------- | --------------- | ----------------------------------------- |
| Page layouts      | Server          | No interactivity needed                   |
| Content blocks    | Server          | Static content from CMS                   |
| Navigation        | Server + Client | Static structure + dropdown interactivity |
| Theme toggle      | Client          | Browser API (localStorage)                |
| Animations        | Client          | Framer Motion requires client             |
| Forms             | Client          | User input + validation                   |
| Remotion Player   | Client          | Browser-only video rendering              |
| Carousels/Sliders | Client          | User interaction                          |

---

## PayloadCMS Configuration

### Collection Pattern

```typescript
import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { publishedOnly } from '@/access/publishedOnly'
import { slugField } from '@/payload/fields/slug'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Product', plural: 'Products' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'updatedAt'],
    group: 'Content',
  },
  access: {
    read: publishedOnly,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField('title'),
    { name: 'content', type: 'richText', required: true, localized: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
  versions: { drafts: { autosave: { interval: 300 } } },
}
```

### Access Control

```typescript
// src/access/authenticated.ts
export const authenticated = ({ req: { user } }) => Boolean(user)

// src/access/publishedOnly.ts
export const publishedOnly = ({ req: { user } }) => {
  if (user) return true
  return { status: { equals: 'published' } }
}
```

### Local API (Server Components)

```typescript
import { getPayload } from 'payload'
import config from '@payload-config'

async function getProducts() {
  const payload = await getPayload({ config })
  return payload.find({
    collection: 'products',
    where: { status: { equals: 'published' } },
    sort: 'title',
    locale: 'en',
  })
}
```

### REST API (Auto-generated)

```
GET /api/pages
GET /api/pages/:id
GET /api/products?where[status][equals]=published
GET /api/blog-posts?sort=-publishedAt&limit=10
GET /api/globals/header
GET /api/globals/footer
```

---

## Tailwind CSS v4 (CSS-First)

No `tailwind.config.js`. The entire theme is defined in `src/styles/globals.css`:

```css
@import 'tailwindcss';

@theme {
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;
  --radius-lg: 0.5rem;
  --animate-accordion-down: accordion-down 200ms ease-out;
  /* ... */
}

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    /* ... semantic color tokens */
  }
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    /* ... */
  }
}
```

Components use semantic tokens (`bg-background`, `text-primary`, `border-border`) — never raw colors. Dark mode is automatic via CSS variable swap.

---

## i18n Architecture

### Routing

Locale is the first path segment: `/en/products`, `/fr/products`. Configured via `next-intl` with the Next.js 16 proxy convention:

```typescript
// src/proxy.ts (Next.js 16 — replaces middleware.ts)
import createMiddleware from 'next-intl/middleware'
import { defaultLocale, locales } from '@/i18n/config'

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
})

export function proxy(request: import('next/server').NextRequest) {
  return intlMiddleware(request)
}
```

### Translation Files

```
src/i18n/
+-- config.ts              # Locale list and default
+-- request.ts             # Server-side i18n setup
+-- messages/
    +-- en.json            # English translations
    +-- fr.json            # Add more locales here
```

Use `useTranslations('namespace')` in Client Components, `getTranslations('namespace')` in Server Components.

---

## Animation Architecture

### Framer Motion with LazyMotion

```typescript
// src/components/motion/MotionProvider.tsx
'use client'
import { LazyMotion, domAnimation } from 'motion/react'

export function MotionProvider({ children }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>
}
```

### Animation Wrapper Pattern

```typescript
// src/components/motion/FadeIn.tsx
'use client'
import { m, useReducedMotion } from 'motion/react'

export function FadeIn({ children, delay = 0, duration = 0.3, className }) {
  const shouldReduce = useReducedMotion()
  return (
    <m.div
      initial={shouldReduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduce ? 0 : duration,
        delay: shouldReduce ? 0 : delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className={className}
    >
      {children}
    </m.div>
  )
}
```

### Constants

```typescript
// src/lib/animations.ts
export const EASE = {
  outQuad: [0.25, 0.46, 0.45, 0.94],
  outCubic: [0.215, 0.61, 0.355, 1],
  inOutCubic: [0.645, 0.045, 0.355, 1],
} as const

export const DURATION = { fast: 0.15, normal: 0.25, slow: 0.4 } as const
export const STAGGER = { fast: 0.05, normal: 0.1, slow: 0.15 } as const
```

**Rules**: Every animation must check `useReducedMotion()`. Only animate `transform` and `opacity`. Duration: 150-300ms for UI.

---

## Remotion Integration

Remotion components are client-only, loaded via `next/dynamic`:

```typescript
// src/components/remotion/RemotionPlayer.tsx
'use client'
import dynamic from 'next/dynamic'

const Player = dynamic(
  () => import('@remotion/player').then((mod) => mod.Player),
  { ssr: false }
)

export function RemotionPlayer({ component, durationInFrames, ...props }) {
  return (
    <Player
      component={component}
      durationInFrames={durationInFrames}
      compositionWidth={1920}
      compositionHeight={1080}
      fps={30}
      style={{ width: '100%' }}
      controls
      {...props}
    />
  )
}
```

---

## Caching Strategy

| Content Type  | Strategy   | Revalidation        |
| ------------- | ---------- | ------------------- |
| Homepage      | ISR        | 60 seconds          |
| Content pages | ISR        | 300 seconds         |
| Blog posts    | ISR        | 300 seconds         |
| Static pages  | Static     | On-demand (webhook) |
| Navigation    | ISR        | 60 seconds          |
| Media         | CDN cached | 1 year              |
| Admin panel   | No cache   | Always fresh        |

### On-Demand Revalidation

```typescript
import { revalidatePath, revalidateTag } from 'next/cache'

// PayloadCMS hook triggers revalidation on save
export const revalidateProduct = async ({ doc }) => {
  revalidatePath(`/products/${doc.slug}`)
  revalidateTag('products')
}
```

### Per-Request Deduplication

```typescript
import { cache } from 'react'

export const getProducts = cache(async () => {
  const payload = await getPayload({ config })
  return payload.find({ collection: 'products', where: { status: { equals: 'published' } } })
})
```

---

## Performance Strategy

### Targets

| Metric | Target  | Strategy                                                          |
| ------ | ------- | ----------------------------------------------------------------- |
| LCP    | < 1.5s  | Preload hero image, Server Components, streaming                  |
| INP    | < 100ms | Minimal JS, `startTransition` for non-blocking updates            |
| CLS    | 0       | Explicit image dimensions, font `size-adjust`, Suspense skeletons |
| FCP    | < 1.0s  | Server Components, streaming, minimal blocking resources          |
| TTFB   | < 200ms | Edge caching, ISR, Vercel edge network                            |

### Image Optimization

```typescript
import Image from 'next/image'

// Above-fold: priority + blur placeholder
<Image src={hero} alt="..." width={1200} height={630} priority placeholder="blur" sizes="100vw" />

// Below-fold: lazy loading (default)
<Image src={content} alt="..." width={800} height={450} sizes="(max-width: 768px) 100vw, 50vw" />
```

- AVIF first, WebP fallback
- `priority` only on above-fold images
- Explicit `width`/`height` prevents CLS
- Maximum quality: 85

### Font Loading

```typescript
import { Geist, Geist_Mono } from 'next/font/google'

export const geistSans = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-sans',
  adjustFontFallback: true,
})
```

- `next/font` exclusively (no `<link>` tags)
- `display: 'swap'` prevents FOIT
- `adjustFontFallback` prevents CLS
- Maximum 2 font families

### Bundle Optimization

- Dynamic import components > 50KB
- Barrel imports banned — import directly from file
- Tree-shaking via named imports
- React Compiler handles memoization automatically

---

## Security

### Headers (next.config.ts)

- `Strict-Transport-Security` — HSTS with preload
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: origin-when-cross-origin`
- `Permissions-Policy` — Disable unused browser APIs
- `Content-Security-Policy` — Configured for Sentry + analytics

### Environment Variables

All accessed via `import { env } from '@/lib/env'` — never `process.env` directly. Validated at build time with Zod schemas. Missing variables fail the build immediately.

---

## SEO

### Metadata

Configured in `src/lib/metadata.ts` using `siteConfig` for consistent branding:

```typescript
export function generatePageMetadata({ title, description, path, type }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: `${siteConfig.url}${path}` },
    openGraph: { title, description, siteName: siteConfig.name, type },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  }
}
```

### Structured Data (JSON-LD)

Type-safe helpers in `src/lib/structured-data.ts` using `schema-dts`:

- `organizationJsonLd()` — Site-wide organization schema
- `websiteJsonLd()` — Site-wide with SearchAction
- `breadcrumbJsonLd(items)` — Per-page breadcrumbs
- `articleJsonLd(article)` — Blog posts
- `faqJsonLd(items)` — FAQ sections

Rendered via `<JsonLd data={...} />` component.

### Sitemap & Robots

Auto-generated from PayloadCMS data in `src/app/sitemap.ts` and `src/app/robots.ts`.

---

## Error Monitoring (Sentry)

**Opt-in** — only activates when `NEXT_PUBLIC_SENTRY_DSN` is set.

| File                            | Purpose                           |
| ------------------------------- | --------------------------------- |
| `sentry.server.config.ts`       | Server runtime init               |
| `sentry.edge.config.ts`         | Edge runtime init                 |
| `src/instrumentation.ts`        | Next.js instrumentation hook      |
| `src/instrumentation-client.ts` | Client-side init + Session Replay |
| `src/app/global-error.tsx`      | React error boundary              |

Source maps uploaded automatically during `pnpm build` when `SENTRY_AUTH_TOKEN` is set.

---

## Draft Mode & Live Preview

Content editors preview unpublished changes via Next.js Draft Mode:

- `/preview` — Validates secret, authenticates via PayloadCMS, enables draft mode
- `/exit-preview` — Disables draft mode
- `RefreshRouteOnSave` component — Listens for PayloadCMS save events, auto-refreshes the page

---

## Testing Infrastructure

| Tool                  | Purpose                  | Config                 |
| --------------------- | ------------------------ | ---------------------- |
| Vitest                | Unit + integration tests | `vitest.config.ts`     |
| React Testing Library | Component testing        | `tests/setup.ts`       |
| Playwright            | E2E tests                | `playwright.config.ts` |

```
tests/
+-- unit/           # Vitest unit tests
+-- integration/    # Integration tests
+-- e2e/            # Playwright E2E tests
```

Run with `pnpm test` (unit) or `pnpm test:e2e` (end-to-end).

---

## CI Pipeline (GitHub Actions)

Runs on every push to `main`/`develop` and every PR:

1. **Quality gate** — lint, type-check, test, knip, format:check
2. **Security audit** — `pnpm audit --audit-level=high`
3. **Production build** — requires quality gate to pass
4. **Lighthouse CI** — On PRs to `main` (3 runs, asserts >= 95% all categories)
5. **Dependabot** — Weekly automated dependency update PRs

---

## Git Workflow

### Branches

```
main              # Production
develop           # Integration
feature/xxx       # Features
fix/xxx           # Bug fixes
chore/xxx         # Maintenance
```

### Hooks

- **Pre-commit** — ESLint + Prettier on staged files, TypeScript type-check
- **Pre-push** — Type-check, unit tests, dead code detection (knip)
- **Commit message** — Conventional commits enforced by commitlint

### Conventional Commits

```
feat(products): add product listing page
fix(hero): resolve CLS issue on mobile
chore(deps): update PayloadCMS to 3.77
perf(images): optimize hero image loading
```
