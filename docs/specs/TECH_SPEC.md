# Scorechain - Technical Architecture Specification

> **Version**: 1.0.0
> **Date**: February 17, 2026

---

## 1. Architecture Overview

```
                                    +-------------------+
                                    |     Vercel CDN    |
                                    |  (Edge Network)   |
                                    +--------+----------+
                                             |
                                    +--------v----------+
                                    |   Next.js 16.1.6  |
                                    |   App Router      |
                                    |   React 19.2.4    |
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
                                    |  PayloadCMS 3.76  |
                                    |  (Next.js Plugin) |
                                    +--------+----------+
                                             |
                        +--------------------+--------------------+
                        |                                         |
               +--------v----------+                    +---------v---------+
               | Vercel Postgres   |                    | Vercel Blob       |
               | (PostgreSQL 16)   |                    | (Media Storage)   |
               +-------------------+                    +-------------------+
```

### Key Architectural Decisions

1. **PayloadCMS runs INSIDE Next.js** - Not a separate service. Single deployment.
2. **App Router only** - No Pages Router. RSC (React Server Components) first.
3. **Route Groups** - `(frontend)` for public site, `(payload)` for admin panel.
4. **Server Components by default** - Client components only when needed (interactivity, animations, browser APIs).
5. **PostgreSQL via Vercel** - Serverless Postgres with connection pooling.
6. **Edge-compatible** - All frontend routes can run on edge where possible.

---

## 2. Next.js 16 Configuration

### next.config.ts

```typescript
import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  // Next.js 16 features
  reactCompiler: true,

  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year
  },

  // Security headers
  headers: async () => [
    {
      source: '/(.*)',
      headers: [
        { key: 'X-DNS-Prefetch-Control', value: 'on' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ],

  // Performance
  poweredByHeader: false,
  compress: true,

  // Bundle analysis (enable with ANALYZE=true)
  ...(process.env.ANALYZE === 'true' && {
    experimental: {
      bundlePagesExternals: true,
    },
  }),
}

export default withPayload(withNextIntl(nextConfig))
```

---

## 3. PayloadCMS Configuration

### payload.config.ts

```typescript
import { buildConfig } from 'payload'
import { vercelPostgresAdapter } from '@payloadcms/db-vercel-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import sharp from 'sharp'
import path from 'path'
import { fileURLToPath } from 'url'

// Collections
import { Pages } from '@/collections/Pages'
import { Products } from '@/collections/Products'
import { Services } from '@/collections/Services'
import { BlogPosts } from '@/collections/BlogPosts'
import { BlogCategories } from '@/collections/BlogCategories'
import { GlossaryEntries } from '@/collections/GlossaryEntries'
import { Partners } from '@/collections/Partners'
import { CaseStudies } from '@/collections/CaseStudies'
import { TeamMembers } from '@/collections/TeamMembers'
import { Testimonials } from '@/collections/Testimonials'
import { Jobs } from '@/collections/Jobs'
import { Media } from '@/collections/Media'
import { Users } from '@/collections/Users'

// Globals
import { Header } from '@/globals/Header'
import { Footer } from '@/globals/Footer'
import { SiteSettings } from '@/globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  // Database
  db: vercelPostgresAdapter({
    pool: {
      connectionString: process.env.POSTGRES_URL,
    },
  }),

  // Rich Text Editor
  editor: lexicalEditor({}),

  // Collections
  collections: [
    Pages,
    Products,
    Services,
    BlogPosts,
    BlogCategories,
    GlossaryEntries,
    Partners,
    CaseStudies,
    TeamMembers,
    Testimonials,
    Jobs,
    Media,
    Users,
  ],

  // Globals
  globals: [Header, Footer, SiteSettings],

  // Admin Panel
  admin: {
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    meta: {
      titleSuffix: '- Scorechain Admin',
      icons: [{ url: '/favicon.ico' }],
    },
  },

  // Plugins
  plugins: [
    vercelBlobStorage({
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN ?? '',
    }),
    seoPlugin({
      collections: [
        'pages',
        'products',
        'services',
        'blog-posts',
        'glossary-entries',
        'case-studies',
        'partners',
      ],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title} | Scorechain`,
      generateDescription: ({ doc }) => doc?.excerpt ?? '',
    }),
  ],

  // Security
  secret: process.env.PAYLOAD_SECRET ?? '',

  // TypeScript
  typescript: {
    outputFile: path.resolve(dirname, 'src/types/payload-types.ts'),
  },

  // Image Processing
  sharp,

  // Localization
  localization: {
    locales: [
      { label: 'English', code: 'en' },
      // Future locales:
      // { label: 'Francais', code: 'fr' },
      // { label: 'Deutsch', code: 'de' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
})
```

### Collection Pattern (Example: Products)

```typescript
// src/collections/Products.ts
import type { CollectionConfig } from 'payload'
import { authenticated } from '@/access/authenticated'
import { publishedOnly } from '@/access/publishedOnly'
import { slugField } from '@/payload/fields/slug'
import { seoFields } from '@/payload/fields/seo'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: {
    singular: 'Product',
    plural: 'Products',
  },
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
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    slugField('title'),
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      localized: true,
      maxLength: 160,
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      localized: true,
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'features',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'description', type: 'textarea', required: true, localized: true },
        { name: 'icon', type: 'text' }, // Lucide icon name
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: { position: 'sidebar' },
    },
    ...seoFields,
  ],
  versions: {
    drafts: { autosave: { interval: 300 } },
  },
}
```

---

## 4. TypeScript Configuration

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",

    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "exactOptionalPropertyTypes": false,
    "forceConsistentCasingInFileNames": true,

    "esModuleInterop": true,
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "skipLibCheck": true,
    "incremental": true,

    "allowJs": true,

    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/types/*": ["./src/types/*"],
      "@/collections/*": ["./src/collections/*"],
      "@/globals/*": ["./src/globals/*"],
      "@/access/*": ["./src/access/*"],
      "@/i18n/*": ["./src/i18n/*"],
      "@payload-config": ["./payload.config.ts"]
    },

    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", ".next", "dist", "remotion.config.ts"]
}
```

---

## 5. Tailwind CSS v4 Configuration

### globals.css (CSS-first configuration)

```css
@import 'tailwindcss';

/* ========================================
   THEME CONFIGURATION (Tailwind v4)
   ======================================== */

@theme {
  /* --- Spacing Scale --- */
  --spacing-0: 0px;
  --spacing-px: 1px;
  --spacing-0\.5: 0.125rem;
  --spacing-1: 0.25rem;
  --spacing-1\.5: 0.375rem;
  --spacing-2: 0.5rem;
  --spacing-2\.5: 0.625rem;
  --spacing-3: 0.75rem;
  --spacing-4: 1rem;
  --spacing-5: 1.25rem;
  --spacing-6: 1.5rem;
  --spacing-8: 2rem;
  --spacing-10: 2.5rem;
  --spacing-12: 3rem;
  --spacing-16: 4rem;
  --spacing-20: 5rem;
  --spacing-24: 6rem;
  --spacing-32: 8rem;

  /* --- Typography Scale --- */
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;

  /* --- Border Radius --- */
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
  --radius-2xl: 1rem;

  /* --- Animations --- */
  --animate-accordion-down: accordion-down 200ms ease-out;
  --animate-accordion-up: accordion-up 200ms ease-out;
  --animate-fade-in: fade-in 300ms ease-out;
  --animate-fade-out: fade-out 200ms ease-out;
  --animate-slide-in-from-top: slide-in-from-top 300ms ease-out;
  --animate-slide-in-from-bottom: slide-in-from-bottom 300ms ease-out;

  @keyframes accordion-down {
    from {
      height: 0;
    }
    to {
      height: var(--radix-accordion-content-height);
    }
  }
  @keyframes accordion-up {
    from {
      height: var(--radix-accordion-content-height);
    }
    to {
      height: 0;
    }
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  @keyframes fade-out {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes slide-in-from-top {
    from {
      transform: translateY(-100%);
    }
    to {
      transform: translateY(0);
    }
  }
  @keyframes slide-in-from-bottom {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }
}

/* ========================================
   SHADCN/UI CSS VARIABLES
   ======================================== */

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
    --chart-1: 12 76% 61%;
    --chart-2: 173 58% 39%;
    --chart-3: 197 37% 24%;
    --chart-4: 43 74% 66%;
    --chart-5: 27 87% 67%;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
    --chart-1: 220 70% 50%;
    --chart-2: 160 60% 45%;
    --chart-3: 30 80% 55%;
    --chart-4: 280 65% 60%;
    --chart-5: 340 75% 55%;
  }
}

/* ========================================
   BASE STYLES
   ======================================== */

@layer base {
  * {
    border-color: hsl(var(--border));
  }

  body {
    background-color: hsl(var(--background));
    color: hsl(var(--foreground));
    font-feature-settings:
      'rlig' 1,
      'calt' 1;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* Tabular numbers for data */
  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }

  /* Smooth scrolling with reduced motion respect */
  html {
    scroll-behavior: smooth;
  }

  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}
```

---

## 6. i18n Architecture

### next-intl Setup

```typescript
// src/i18n/config.ts
export const locales = ['en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

// src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { locales, defaultLocale } from './config'

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(locales, requested) ? requested : defaultLocale

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  }
})

// src/middleware.ts
import createMiddleware from 'next-intl/middleware'
import { locales, defaultLocale } from '@/i18n/config'

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed', // No /en/ prefix for default locale
})

export const config = {
  matcher: ['/((?!api|_next|_vercel|admin|.*\\..*).*)'],
}
```

### Translation File Structure

```json
// src/i18n/messages/en.json
{
  "common": {
    "navigation": {
      "products": "Products",
      "services": "Services",
      "customers": "Customers",
      "partners": "Partners",
      "blog": "Blog",
      "resources": "Resources"
    },
    "actions": {
      "bookDemo": "Book a Demo",
      "learnMore": "Learn More",
      "contactUs": "Contact Us",
      "tryNow": "Try Now"
    },
    "theme": {
      "light": "Light",
      "dark": "Dark",
      "system": "System"
    }
  },
  "metadata": {
    "title": "Scorechain - Blockchain Analytics & Compliance",
    "description": "Streamline your digital assets compliance with Scorechain's blockchain analytics platform."
  }
}
```

---

## 7. Animation Architecture

### Framer Motion Setup (LazyMotion for Performance)

```typescript
// src/components/motion/MotionProvider.tsx
'use client'

import { LazyMotion, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'

export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>
}

// src/components/motion/FadeIn.tsx
'use client'

import { m } from 'motion/react'
import { useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

interface FadeInProps {
  children: ReactNode
  delay?: number
  duration?: number
  className?: string
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.3,
  className,
}: FadeInProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <m.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.25, 0.46, 0.45, 0.94], // ease-out-quad
      }}
      className={className}
    >
      {children}
    </m.div>
  )
}
```

### Animation Constants

```typescript
// src/lib/animations.ts
export const EASE = {
  outQuad: [0.25, 0.46, 0.45, 0.94],
  outCubic: [0.215, 0.61, 0.355, 1],
  outQuart: [0.165, 0.84, 0.44, 1],
  inOutCubic: [0.645, 0.045, 0.355, 1],
} as const

export const DURATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
} as const

export const STAGGER = {
  fast: 0.05,
  normal: 0.1,
  slow: 0.15,
} as const
```

---

## 8. Remotion Integration

### Setup Pattern

```typescript
// src/components/remotion/RemotionPlayer.tsx
'use client'

import dynamic from 'next/dynamic'
import type { ComponentProps } from 'react'

// Dynamic import to avoid SSR issues
const Player = dynamic(
  () => import('@remotion/player').then((mod) => mod.Player),
  { ssr: false }
)

interface RemotionPlayerProps {
  component: ComponentProps<typeof Player>['component']
  durationInFrames: number
  compositionWidth?: number
  compositionHeight?: number
  fps?: number
  inputProps?: Record<string, unknown>
}

export function RemotionPlayer({
  component,
  durationInFrames,
  compositionWidth = 1920,
  compositionHeight = 1080,
  fps = 30,
  inputProps,
}: RemotionPlayerProps) {
  return (
    <Player
      component={component}
      durationInFrames={durationInFrames}
      compositionWidth={compositionWidth}
      compositionHeight={compositionHeight}
      fps={fps}
      inputProps={inputProps}
      style={{ width: '100%' }}
      controls
    />
  )
}
```

---

## 9. Component Architecture

### Component Hierarchy

```
Providers (root layout)
+-- ThemeProvider (next-themes)
+-- MotionProvider (LazyMotion)
+-- NextIntlClientProvider
    +-- Layout Components
    |   +-- Header (Server Component + Client interactivity)
    |   +-- Footer (Server Component)
    |   +-- Breadcrumbs (Server Component)
    +-- Page Components
    |   +-- Hero sections
    |   +-- Content blocks (from PayloadCMS)
    |   +-- Feature grids
    |   +-- Testimonial carousels
    +-- UI Components (shadcn/ui)
    |   +-- Button, Card, Dialog, etc.
    +-- Form Components
    |   +-- Contact form
    |   +-- Demo booking form
    |   +-- Newsletter signup
    +-- Motion Components
        +-- FadeIn, SlideIn, StaggerChildren
```

### Server vs Client Component Strategy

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
| Search            | Client          | Real-time filtering                       |

---

## 10. Database Schema Overview

PayloadCMS auto-generates the database schema from collection configs. Key tables:

```
pages              - Static pages (Home, About, etc.)
products           - Product pages
services           - Service pages
blog_posts         - Blog articles
blog_categories    - Blog taxonomy
glossary_entries   - 440+ glossary terms
partners           - Partner profiles
partner_categories - Partner taxonomy
case_studies       - Customer success stories
team_members       - Team profiles
testimonials       - Customer quotes
jobs               - Career listings
media              - Media library
users              - Admin users
header             - Navigation global
footer             - Footer global
site_settings      - Site-wide settings
```

### Relationships

```
blog_posts -> blog_categories (many-to-many)
blog_posts -> users (author)
blog_posts -> media (featured image)
products -> media (featured image)
partners -> partner_categories (many-to-many)
case_studies -> products (related products)
team_members -> media (avatar)
header -> media (logo)
```

---

## 11. API Layer

### PayloadCMS REST API (Auto-generated)

```
GET    /api/pages                    # List pages
GET    /api/pages/:id                # Get page by ID
GET    /api/products?where[status][equals]=published
GET    /api/blog-posts?sort=-publishedAt&limit=10
GET    /api/glossary-entries?where[slug][equals]=aml
GET    /api/globals/header            # Get header navigation
GET    /api/globals/footer            # Get footer links
GET    /api/globals/site-settings     # Get site settings
```

### Local API (Server Components)

```typescript
// Direct database access in Server Components
import { getPayload } from 'payload'
import config from '@payload-config'

async function getProducts() {
  const payload = await getPayload({ config })
  const products = await payload.find({
    collection: 'products',
    where: { status: { equals: 'published' } },
    sort: 'title',
    locale: 'en',
  })
  return products.docs
}
```

---

## 12. Caching Strategy

| Content Type     | Strategy   | Revalidation        |
| ---------------- | ---------- | ------------------- |
| Homepage         | ISR        | 60 seconds          |
| Product pages    | ISR        | 300 seconds         |
| Blog posts       | ISR        | 300 seconds         |
| Glossary entries | Static     | On-demand (webhook) |
| Navigation       | ISR        | 60 seconds          |
| Media            | CDN cached | 1 year              |
| Admin panel      | No cache   | Always fresh        |

### On-Demand Revalidation

```typescript
// Payload hook to trigger revalidation
import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidateProduct = async ({ doc }) => {
  revalidatePath(`/products/${doc.slug}`)
  revalidateTag('products')
}
```
