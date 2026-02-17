# Scorechain - Performance & Lighthouse 100/100 Specification

> **Version**: 1.0.0
> **Date**: February 17, 2026
> **Target**: 100/100 on ALL Lighthouse metrics (Performance, Accessibility, Best Practices, SEO)

---

## 1. Performance (Score: 100)

### 1.1 Core Web Vitals Targets

| Metric                              | Target  | Strategy                                                                                 |
| ----------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| **LCP** (Largest Contentful Paint)  | < 1.5s  | Preload hero image, optimize server response, use `priority` on above-fold images        |
| **INP** (Interaction to Next Paint) | < 100ms | Minimize JS execution, use `startTransition`, avoid layout thrashing                     |
| **CLS** (Cumulative Layout Shift)   | 0       | Reserve space for async content, explicit `width`/`height` on images, font `size-adjust` |
| **FCP** (First Contentful Paint)    | < 1.0s  | Server Components, streaming, minimal blocking resources                                 |
| **TTFB** (Time to First Byte)       | < 200ms | Edge caching, ISR, Vercel edge network                                                   |

### 1.2 Image Optimization

```typescript
// MANDATORY: All images use next/image
import Image from 'next/image'

// Above-the-fold hero image
<Image
  src={heroImage}
  alt="Descriptive alt text" // REQUIRED - never empty
  width={1200}
  height={630}
  priority // Preloads the image
  sizes="100vw"
  quality={85}
  placeholder="blur"
  blurDataURL={blurHash} // Generate at build time
/>

// Below-the-fold images
<Image
  src={contentImage}
  alt="Descriptive alt text"
  width={800}
  height={450}
  loading="lazy" // Default behavior
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
/>
```

**Rules:**

- AVIF format first, WebP fallback (configured in `next.config.ts`)
- `priority` on above-fold images ONLY (hero, logo)
- Explicit `width` and `height` to prevent CLS
- `sizes` attribute for responsive images
- `placeholder="blur"` with generated blur hash
- Maximum quality: 85 (AVIF/WebP compress well)

### 1.3 Font Loading Strategy

```typescript
// src/lib/fonts.ts
import { Geist, Geist_Mono } from 'next/font/google'

export const geistSans = Geist({
  subsets: ['latin'],
  display: 'swap', // Prevent FOIT (Flash of Invisible Text)
  variable: '--font-geist-sans',
  preload: true,
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
  adjustFontFallback: true, // Automatic size-adjust for CLS prevention
})

export const geistMono = Geist_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-mono',
  preload: true,
  fallback: ['ui-monospace', 'monospace'],
  adjustFontFallback: true,
})
```

**Rules:**

- Use `next/font` exclusively (no `<link>` tags for fonts)
- `display: 'swap'` on all fonts
- `adjustFontFallback: true` for CLS prevention
- Subset to `latin` only (unless other charsets needed)
- Preload only fonts used above the fold
- Maximum 2 font families

### 1.4 Script Loading

```typescript
// Third-party scripts MUST use next/script
import Script from 'next/script'

// Analytics - load after page is interactive
<Script
  src="https://analytics.example.com/script.js"
  strategy="afterInteractive"
/>

// Non-critical scripts - load when idle
<Script
  src="https://widget.example.com/chat.js"
  strategy="lazyOnload"
/>

// NEVER use strategy="beforeInteractive" unless absolutely necessary
```

**Rules:**

- NO inline `<script>` tags
- Analytics: `afterInteractive`
- Chat widgets, trackers: `lazyOnload`
- Critical polyfills only: `beforeInteractive`

### 1.5 Bundle Optimization

```typescript
// Dynamic imports for heavy components
import dynamic from 'next/dynamic'

// Remotion Player (heavy, client-only)
const RemotionPlayer = dynamic(
  () => import('@/components/remotion/RemotionPlayer'),
  { ssr: false, loading: () => <PlayerSkeleton /> }
)

// Code editor, charts, etc.
const Chart = dynamic(
  () => import('@/components/charts/BarChart'),
  { loading: () => <ChartSkeleton /> }
)
```

**Rules:**

- Dynamic import components > 50KB
- Always provide loading fallback (skeleton, not spinner)
- `ssr: false` for browser-only components
- Barrel file imports are BANNED - import directly from file
- Tree-shaking: Import only what you use (`import { Button } from '@/components/ui/button'`)

### 1.6 Server Components First

```typescript
// DEFAULT: Server Component (no directive needed)
async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug) // Direct DB access
  return <ProductLayout product={product} />
}

// ONLY when needed: Client Component
'use client' // At the top of the file

function InteractiveFeature() {
  const [isOpen, setIsOpen] = useState(false)
  // ... interactive logic
}
```

**Rules:**

- Server Components are the DEFAULT
- `'use client'` only for: user interaction, browser APIs, hooks (useState, useEffect), animations
- Push client boundaries DOWN the tree (make leaves client, not roots)
- Never pass functions as props from Server to Client components

### 1.7 Caching & Revalidation

```typescript
// Static pages (build-time)
export const revalidate = false // or export const dynamic = 'force-static'

// ISR pages (revalidate periodically)
export const revalidate = 60 // seconds

// Dynamic pages (always fresh)
export const dynamic = 'force-dynamic'

// Fetch with caching
const data = await fetch(url, {
  next: { revalidate: 3600, tags: ['products'] },
})

// On-demand revalidation
import { revalidateTag } from 'next/cache'
revalidateTag('products')
```

---

## 2. Accessibility (Score: 100)

### 2.1 Semantic HTML

```html
<!-- CORRECT: Semantic structure -->
<header>
  <nav aria-label="Main navigation">
    <ul role="list">
      <li><a href="/products">Products</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <h1>Page Title</h1>
    <section aria-labelledby="features-heading">
      <h2 id="features-heading">Features</h2>
    </section>
  </article>
</main>

<footer>
  <nav aria-label="Footer navigation">...</nav>
</footer>
```

**Rules:**

- One `<h1>` per page
- Heading hierarchy: h1 > h2 > h3 (no skipping levels)
- `<main>` landmark on every page
- `<nav>` with `aria-label` for navigation regions
- `<section>` with `aria-labelledby` or `aria-label`
- Lists (`<ul>`, `<ol>`) for navigation and repeated items
- `<button>` for actions, `<a>` for navigation

### 2.2 ARIA & Focus Management

```typescript
// Icon-only buttons MUST have aria-label
<Button variant="ghost" size="icon" aria-label="Toggle theme">
  <SunIcon className="h-5 w-5" />
</Button>

// Interactive elements need focus styles
// Tailwind: focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2

// Skip to main content link
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:ring-2"
>
  Skip to main content
</a>
```

### 2.3 Color Contrast

| Element                              | Minimum Ratio |
| ------------------------------------ | ------------- |
| Normal text (< 18px)                 | 4.5:1         |
| Large text (>= 18px bold or >= 24px) | 3:1           |
| UI components (borders, icons)       | 3:1           |
| Focus indicators                     | 3:1           |

### 2.4 Reduced Motion

```typescript
// EVERY animation must respect prefers-reduced-motion

// CSS approach
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

// Framer Motion approach
import { useReducedMotion } from 'motion/react'

function AnimatedComponent() {
  const shouldReduce = useReducedMotion()
  return (
    <m.div
      initial={shouldReduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduce ? 0 : 0.3 }}
    />
  )
}
```

### 2.5 Form Accessibility

```typescript
// Every input needs a visible label
<label htmlFor="email">Email address</label>
<input
  id="email"
  type="email"
  required
  aria-required="true"
  aria-describedby="email-error"
  aria-invalid={!!errors.email}
/>
{errors.email && (
  <p id="email-error" role="alert" className="text-destructive">
    {errors.email.message}
  </p>
)}
```

---

## 3. Best Practices (Score: 100)

### 3.1 Security Headers

Configured in `next.config.ts`:

- `Strict-Transport-Security`: HSTS with preload
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` (or CSP frame-ancestors)
- `Referrer-Policy: origin-when-cross-origin`
- `Permissions-Policy`: Disable unused APIs

### 3.2 Console & Errors

- Zero `console.log` in production (ESLint rule: `no-console`)
- Proper error boundaries for React errors
- Structured error logging (not console)

### 3.3 HTTPS & Mixed Content

- All resources loaded over HTTPS
- No mixed content warnings
- Secure cookies (`SameSite`, `Secure`, `HttpOnly`)

### 3.4 Image Aspect Ratios

- All images have explicit `width` and `height`
- `aspect-ratio` CSS for responsive containers
- No layout shift from image loading

---

## 4. SEO (Score: 100)

### 4.1 Metadata Configuration

```typescript
// src/lib/metadata.ts
import type { Metadata } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://scorechain.com'

export function generatePageMetadata({
  title,
  description,
  image,
  path,
  type = 'website',
}: {
  title: string
  description: string
  image?: string
  path: string
  type?: 'website' | 'article'
}): Metadata {
  const url = `${BASE_URL}${path}`
  const ogImage = image || `${BASE_URL}/og-default.jpg`

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Scorechain',
      type,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}
```

### 4.2 Structured Data

```typescript
// JSON-LD for Organization
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Scorechain",
  "url": "https://scorechain.com",
  "logo": "https://scorechain.com/logo.png",
  "description": "Blockchain analytics and compliance platform",
  "sameAs": [
    "https://twitter.com/scorechain",
    "https://linkedin.com/company/scorechain"
  ]
}

// JSON-LD for Product pages
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Wallet Transaction Screening",
  "description": "...",
  "brand": { "@type": "Brand", "name": "Scorechain" }
}

// JSON-LD for Blog posts
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "...",
  "author": { "@type": "Person", "name": "..." },
  "datePublished": "...",
  "publisher": { "@type": "Organization", "name": "Scorechain" }
}

// JSON-LD for FAQ pages
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [...]
}

// JSON-LD for BreadcrumbList
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [...]
}
```

### 4.3 Sitemap

```typescript
// src/app/sitemap.ts
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://scorechain.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })

  // Fetch all published content
  const [products, services, blogPosts, glossary] = await Promise.all([
    payload.find({ collection: 'products', where: { status: { equals: 'published' } } }),
    payload.find({ collection: 'services', where: { status: { equals: 'published' } } }),
    payload.find({
      collection: 'blog-posts',
      where: { status: { equals: 'published' } },
      limit: 1000,
    }),
    payload.find({
      collection: 'glossary-entries',
      where: { status: { equals: 'published' } },
      limit: 1000,
    }),
  ])

  return [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    // ... map all content URLs
  ]
}
```

### 4.4 Robots.txt

```typescript
// src/app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/_next/'],
      },
    ],
    sitemap: 'https://scorechain.com/sitemap.xml',
  }
}
```

---

## 5. Performance Monitoring Checklist

### Pre-Launch

- [ ] Run Lighthouse CI in GitHub Actions
- [ ] Bundle analyzer shows no unexpected large modules
- [ ] All images are optimized (AVIF/WebP, correct dimensions)
- [ ] Fonts load with `font-display: swap`
- [ ] No render-blocking resources
- [ ] Critical CSS inlined
- [ ] Third-party scripts deferred
- [ ] CLS is 0 (check layout shift debug)
- [ ] INP under 100ms (check long tasks)
- [ ] All pages pass Lighthouse 100/100

### Ongoing

- [ ] Vercel Analytics enabled for real-user metrics
- [ ] Speed Insights tracking Core Web Vitals
- [ ] Bundle size tracked in CI (fail if increases significantly)
- [ ] Lighthouse CI runs on every PR
