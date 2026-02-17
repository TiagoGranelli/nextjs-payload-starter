# Scorechain Website - AI Development Guide

> This file is the source of truth for AI-assisted development on the Scorechain website project.
> Read this FIRST before making any changes to the codebase.

---

## Project Identity

**Scorechain** is a blockchain analytics and compliance platform. This is the corporate website rebuild — a content-heavy marketing and product showcase site. It is NOT a SaaS application. Think: Vercel.com, Linear.app marketing pages, Stripe.com — polished, performant, content-driven.

---

## Tech Stack (Exact Versions)

| Layer           | Technology                   | Version |
| --------------- | ---------------------------- | ------- |
| Framework       | Next.js (App Router)         | 16.1.x  |
| UI Library      | React (Server Components)    | 19.x    |
| Type System     | TypeScript (strict)          | 5.9.x   |
| CMS             | PayloadCMS                   | 3.76.x  |
| Database        | PostgreSQL (Vercel Postgres) | 16.x    |
| Styling         | Tailwind CSS (v4, CSS-first) | 4.1.x   |
| Components      | shadcn/ui (ALL installed)    | latest  |
| Animations      | motion (Framer Motion)       | 12.x    |
| Video           | Remotion + @remotion/player  | 4.x     |
| i18n            | next-intl                    | 4.x     |
| Theme           | next-themes                  | latest  |
| Forms           | react-hook-form + zod        | latest  |
| Package Manager | pnpm                         | 10.x    |
| Hosting         | Vercel                       | -       |

---

## Architecture Rules

### Server Components First (DEFAULT)

Every component is a Server Component unless it NEEDS to be a Client Component.

**Use Client Components ONLY for:**

- User interaction (onClick, onChange, onSubmit)
- React hooks (useState, useEffect, useRef)
- Browser APIs (localStorage, window, IntersectionObserver)
- Animations (Framer Motion)
- Third-party client libraries (Remotion Player)

**Indicators you're doing it wrong:**

- `'use client'` at the top of a page component → Push it down to leaf components
- Passing server data through many client component layers → Restructure
- Fetching data in a client component that could be a server component → Move up

### Data Fetching

```typescript
// ALWAYS use PayloadCMS Local API in Server Components
import { getPayload } from 'payload'
import config from '@payload-config'

async function getData() {
  const payload = await getPayload({ config })
  return payload.find({
    collection: 'products',
    where: { status: { equals: 'published' } },
  })
}

// NEVER use fetch('/api/...') in Server Components
// NEVER use useEffect for data fetching that could be server-side
```

### Parallel Data Fetching (MANDATORY)

```typescript
// CORRECT: Parallel
const [products, services, testimonials] = await Promise.all([
  getProducts(),
  getServices(),
  getTestimonials(),
])

// WRONG: Sequential (waterfall)
const products = await getProducts()
const services = await getServices() // Waits for products
const testimonials = await getTestimonials() // Waits for services
```

---

## File Structure

```
src/
+-- app/
|   +-- (frontend)/[locale]/     # Public website routes
|   +-- (payload)/               # PayloadCMS admin + API
|   +-- layout.tsx               # Root layout
+-- collections/                 # PayloadCMS collection configs
+-- globals/                     # PayloadCMS global configs
+-- components/
|   +-- ui/                      # shadcn/ui (DO NOT MODIFY directly)
|   +-- layout/                  # Header, Footer, Container, etc.
|   +-- blocks/                  # CMS content block renderers
|   +-- forms/                   # Form components
|   +-- motion/                  # Animation wrapper components
|   +-- remotion/                # Remotion video components
+-- hooks/                       # Custom React hooks
+-- lib/                         # Utility functions
+-- styles/globals.css           # Tailwind v4 + theme variables
+-- i18n/                        # Internationalization
+-- access/                      # PayloadCMS access control
+-- payload/                     # PayloadCMS hooks, fields, blocks
+-- types/                       # Shared TypeScript types
```

---

## Coding Standards (STRICT)

### Zero Tolerance for Suppressed Errors (MANDATORY)

**No ESLint rule, TypeScript error, or warning may be disabled, ignored, or suppressed without explicit human approval.**

This means:

- **NEVER** add `// eslint-disable-next-line`, `/* eslint-disable */`, or any ESLint suppression comment
- **NEVER** add `// @ts-ignore`, `// @ts-expect-error`, or `// @ts-nocheck`
- **NEVER** add `as any`, `as unknown as T`, or any unsafe type assertion
- **NEVER** change an ESLint rule from `error` to `warn` or `off` to make code pass
- **NEVER** add files or patterns to ESLint/TypeScript ignore lists to bypass errors

If a lint or type error appears, the correct response is to **fix the code**, not silence the error.

**The only exception**: If the error is genuinely unfixable (e.g., a third-party library type bug), the agent MUST:

1. **Stop** and explain the exact error, why it occurs, and why it cannot be fixed properly
2. **Propose** the specific suppression it wants to add (exact comment, exact line)
3. **Wait** for explicit human approval before adding the suppression
4. **Add a comment** next to the suppression explaining why it exists and linking to the upstream issue if applicable

Example of an acceptable suppression (only after human approval):

```typescript
// APPROVED: react-day-picker v9 types use index signatures that conflict with
// our strict noPropertyAccessFromIndexSignature setting. Upstream issue: #XYZ
// eslint-disable-next-line @typescript-eslint/dot-notation
```

**Silently suppressing errors is treated as a defect, not a fix.**

### TypeScript

- `strict: true` with all flags — no exceptions
- **BANNED**: `as any`, `@ts-ignore`, `@ts-expect-error`, `as unknown as T`
- Use `type` imports: `import type { X } from '...'`
- Named exports for components, default exports for pages only

### Naming

| Entity      | Convention                     | Example                                           |
| ----------- | ------------------------------ | ------------------------------------------------- |
| Components  | PascalCase file + named export | `ProductCard.tsx` → `export function ProductCard` |
| Hooks       | `use` prefix                   | `useMediaQuery.ts`                                |
| Utilities   | camelCase                      | `formatDate.ts`                                   |
| Collections | kebab-case slug                | `blog-posts`                                      |
| CSS vars    | kebab-case                     | `--primary-foreground`                            |
| Constants   | SCREAMING_SNAKE                | `MAX_ITEMS_PER_PAGE`                              |

### Imports (Enforced by ESLint)

```
1. react / next.js
2. External packages
3. @/* internal aliases
4. Relative imports
5. Type-only imports (last in each group)
```

### CSS / Tailwind

- **ALWAYS** use semantic tokens: `bg-background`, `text-foreground`, `border-border`
- **NEVER** use raw colors: `bg-white`, `text-black`, `bg-gray-100`
- Use `cn()` for conditional classes (from `@/lib/utils`)
- Mobile-first responsive: base → `md:` → `lg:` → `xl:`
- Prettier auto-sorts Tailwind classes

### Components

- Props interface defined above component
- `className` prop on all visual components (for composability)
- Use `cn()` to merge parent className with component classes
- Render `null` for empty states, not empty fragments

---

## PayloadCMS Conventions

### Collection Pattern

```typescript
import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Product', plural: 'Products' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'updatedAt'],
    group: 'Content',
  },
  access: {
    read: publishedOnly, // Public can read published only
    create: authenticated, // Logged-in users can create
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField('title'),
    { name: 'content', type: 'richText', required: true, localized: true },
    { name: 'status', type: 'select', options: ['draft', 'published'], defaultValue: 'draft' },
  ],
  versions: { drafts: { autosave: { interval: 300 } } },
}
```

### Reusable Fields

```typescript
// src/payload/fields/slug.ts - Reuse across collections
export function slugField(sourceField: string) { ... }

// src/payload/fields/seo.ts - SEO fields for all content
export const seoFields = [
  { name: 'metaTitle', type: 'text', admin: { position: 'sidebar' } },
  { name: 'metaDescription', type: 'textarea', maxLength: 160 },
  { name: 'ogImage', type: 'upload', relationTo: 'media' },
]
```

### Access Control

```typescript
// src/access/authenticated.ts
export const authenticated = ({ req: { user } }) => Boolean(user)

// src/access/publishedOnly.ts
export const publishedOnly = ({ req: { user } }) => {
  if (user) return true // Admins see everything
  return { status: { equals: 'published' } } // Public sees published only
}
```

---

## Animation Rules

### Use Framer Motion (motion) via `m` component

```typescript
'use client'
import { m, useReducedMotion } from 'motion/react'

function AnimatedSection({ children }) {
  const shouldReduce = useReducedMotion()

  return (
    <m.div
      initial={shouldReduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduce ? 0 : 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </m.div>
  )
}
```

### Animation Constants

```typescript
// Use from @/lib/animations — never hardcode values
import { EASE, DURATION, STAGGER } from '@/lib/animations'
```

### Rules

- **EVERY** animation must check `useReducedMotion()`
- Only animate `transform` and `opacity` (GPU-accelerated)
- Use `LazyMotion` with `domAnimation` (loaded at root)
- Duration: 150-300ms for UI, never > 400ms
- Use `ease-out` for entrances, `ease-in-out` for on-screen movement
- No bounce effects in product UI (marketing pages can be more playful)

---

## Remotion Rules

- **ALWAYS** use `dynamic(() => import(...), { ssr: false })` for Remotion components
- Remotion Player is CLIENT-ONLY — wrap in `'use client'` component
- Keep Remotion compositions in `src/remotion/compositions/`
- Use `@remotion/player` for web embedding, never full Remotion bundler

---

## i18n Rules

- All user-facing strings MUST come from translation files (`src/i18n/messages/*.json`)
- Use `useTranslations('namespace')` in Client Components
- Use `getTranslations('namespace')` in Server Components
- Keys are dot-notation: `common.navigation.products`
- Keep translation files flat per namespace, not deeply nested
- PayloadCMS localization for CMS content, next-intl for UI strings

---

## Performance Rules (Lighthouse 100/100)

### Images

- **ALWAYS** use `next/image` — never `<img>`
- `priority` on above-fold images only (hero, logo)
- Explicit `width` and `height` on ALL images
- `sizes` attribute for responsive images
- `placeholder="blur"` with generated blur data

### Fonts

- Use `next/font` — never `<link>` for fonts
- `display: 'swap'` on all fonts
- Maximum 2 font families
- `adjustFontFallback: true` for CLS prevention

### Bundle Size

- Dynamic import components > 50KB
- **BANNED**: Barrel file imports (`import { X } from './components'`)
- Import directly: `import { Button } from '@/components/ui/button'`
- No `console.log` in production (ESLint enforced)

### Caching

- Static pages: `export const revalidate = false`
- ISR pages: `export const revalidate = 60` (or appropriate interval)
- Dynamic pages: `export const dynamic = 'force-dynamic'`
- Media: CDN-cached with 1-year TTL

---

## Git Workflow

### Branches

```
main → Production
develop → Integration
feature/SC-xxx → Features
fix/SC-xxx → Bug fixes
chore/SC-xxx → Maintenance
```

### Commits (Conventional)

```
feat(products): add product listing page
fix(hero): resolve CLS issue on mobile
chore(deps): update PayloadCMS to 3.77
docs(api): add collection field documentation
perf(images): optimize hero image loading
```

### Pre-commit (Automatic)

1. ESLint --fix on staged .ts/.tsx files
2. Prettier --write on staged files
3. commitlint validates commit message

---

## Environment Variables

```bash
# .env.local (NEVER commit)
DATABASE_URI=postgres://...          # Vercel Postgres connection string
PAYLOAD_SECRET=your-secret-here      # JWT encryption secret (min 32 chars)
BLOB_READ_WRITE_TOKEN=vercel_blob_.. # Vercel Blob storage token
NEXT_PUBLIC_SITE_URL=https://scorechain.com  # Public site URL
POSTGRES_URL=postgres://...          # Vercel Postgres URL
```

**Rules:**

- `NEXT_PUBLIC_` prefix for client-accessible variables ONLY
- All secrets in `.env.local` (gitignored)
- `.env.example` documents required variables (no values)

---

## Testing

### Infrastructure (Ready, Tests Added Later)

- **Unit**: Vitest + React Testing Library
- **E2E**: Playwright
- **Run**: `pnpm test` (Vitest), `pnpm test:e2e` (Playwright)

### Test File Location

```
tests/unit/lib/format-date.test.ts
tests/unit/components/ProductCard.test.tsx
tests/e2e/products.spec.ts
```

---

## Common Pitfalls

| Pitfall                           | Solution                                      |
| --------------------------------- | --------------------------------------------- |
| Fetching data in Client Component | Move to Server Component, pass data as props  |
| `'use client'` on page component  | Push client boundary to leaf components       |
| Sequential data fetching          | Use `Promise.all()` for parallel fetches      |
| Raw Tailwind colors               | Use semantic tokens (`bg-background`)         |
| Missing `alt` text on images      | Required field in PayloadCMS Media collection |
| Animation without reduced motion  | Always check `useReducedMotion()`             |
| Barrel imports                    | Import directly from specific file            |
| `console.log` left in code        | ESLint `no-console` rule catches this         |
| Inline styles                     | Use Tailwind classes or CSS modules           |
| `any` type                        | Find the correct type or create one           |

---

## Quick Reference Commands

```bash
pnpm dev          # Start development server
pnpm build        # Production build
pnpm lint         # Run ESLint
pnpm lint:fix     # Fix auto-fixable lint issues
pnpm format       # Run Prettier
pnpm type-check   # TypeScript type checking
pnpm test         # Run unit tests
pnpm test:e2e     # Run E2E tests
pnpm analyze      # Bundle analysis
pnpm generate:types  # Generate PayloadCMS types
```
