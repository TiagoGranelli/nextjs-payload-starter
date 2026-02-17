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
| URL State       | nuqs                         | 2.x     |
| Compiler        | React Compiler               | 1.0.x   |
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

### File Size and Single Responsibility (MANDATORY)

**Every file must be under 400 lines.** No exceptions. If a file approaches this limit, it is doing too much and must be split.

**Every component must do ONE thing.** A component that fetches data, manages state, AND renders UI is a violation. Split it:

```typescript
// WRONG: One component doing everything
function ProductPage() {
  const [filters, setFilters] = useState(...)       // State management
  const products = await getProducts(filters)        // Data fetching
  return (                                           // Rendering
    <div>
      <FilterBar filters={filters} onChange={setFilters} />
      {products.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}

// CORRECT: Separated concerns
// src/app/(frontend)/[locale]/products/page.tsx — Data fetching (Server Component)
async function ProductsPage({ searchParams }) {
  const filters = parseFilters(await searchParams)
  const products = await getProducts(filters)
  return <ProductsView products={products} initialFilters={filters} />
}

// src/components/products/ProductsView.tsx — Rendering + state (Client Component)
'use client'
function ProductsView({ products, initialFilters }) {
  const [filters, setFilters] = useQueryStates(filterParsers)
  return (
    <>
      <FilterBar filters={filters} onChange={setFilters} />
      <ProductGrid products={products} />
    </>
  )
}

// src/components/products/ProductGrid.tsx — Pure rendering
function ProductGrid({ products }) {
  return products.map(p => <ProductCard key={p.id} product={p} />)
}
```

**Splitting rules:**

- **Data fetching** → Server Component (page or layout)
- **State + interaction** → Client Component (leaf)
- **Pure rendering** → Server or Client Component (separate file)
- **Business logic** → Utility function in `src/lib/`
- **Custom hooks** → `src/hooks/` (one hook per file)

---

## React 19 + React Compiler Rules (MANDATORY — STRICT ENFORCEMENT)

React Compiler is enabled (`reactCompiler: true` in `next.config.ts`). **Every rule in this section is non-negotiable.** Code that violates these rules must be rejected in review.

### React Compiler — No Manual Memoization (ABSOLUTE BAN)

The React Compiler automatically memoizes components, hooks, and expressions. Manual memoization is **BANNED with zero exceptions**.

- **BANNED**: `React.memo()` — the compiler handles component memoization
- **BANNED**: `useMemo()` — the compiler detects and memoizes expensive computations
- **BANNED**: `useCallback()` — the compiler stabilizes function references automatically
- **BANNED**: `React.lazy()` — use `next/dynamic` for code splitting instead
- **BANNED**: `import * as React from 'react'` — use named imports only

If you see any of these in existing code (including shadcn/ui overrides or custom components), **remove them**. The only exception is `src/components/ui/` which is managed by the shadcn CLI and excluded from linting.

```typescript
// WRONG: Manual memoization (unnecessary with React Compiler)
const filteredItems = useMemo(() => items.filter(i => i.active), [items])
const handleClick = useCallback(() => setOpen(true), [])
const MemoizedCard = React.memo(ProductCard)

// CORRECT: Just write plain code — the compiler optimizes it
const filteredItems = items.filter(i => i.active)
const handleClick = () => { setOpen(true) }
function ProductCard({ product }: ProductCardProps) { ... }
```

### `use()` Hook — Replaces useContext (MANDATORY)

The `use()` hook replaces `useContext()`. Unlike other hooks, `use()` CAN be called conditionally (inside if/else, loops, or after early returns). It also reads promises for Suspense-based data loading.

```typescript
// WRONG: Old pattern — do NOT use useContext anywhere
import { useContext } from 'react'
const theme = useContext(ThemeContext)

// CORRECT: React 19 use() hook — can be called conditionally
import { use } from 'react'
const theme = use(ThemeContext)

// CORRECT: Conditional usage (unlike other hooks, this is ALLOWED)
function UserProfile({ isLoggedIn }: { isLoggedIn: boolean }) {
  if (!isLoggedIn) return <LoginPrompt />
  const user = use(UserContext) // Called after early return — valid with use()
  return <Profile user={user} />
}

// CORRECT: Reading promises with Suspense
function Comments({ commentsPromise }: { commentsPromise: Promise<Comment[]> }) {
  const comments = use(commentsPromise) // Suspends until resolved
  return comments.map(c => <CommentCard key={c.id} comment={c} />)
}
```

### `ref` as a Prop — No More forwardRef (ABSOLUTE BAN)

`forwardRef` is deprecated in React 19. `ref` is now a regular prop. **Never use `forwardRef` in any new or modified code.**

```typescript
// WRONG: Old forwardRef pattern — BANNED
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  return <input ref={ref} {...props} />
})

// CORRECT: React 19 — ref is just a prop
function Input({ ref, ...props }: InputProps & { ref?: React.Ref<HTMLInputElement> }) {
  return <input ref={ref} {...props} />
}
```

### Form Actions — useActionState and useFormStatus

```typescript
// Server action (in a separate file or inline with 'use server')
async function submitForm(prevState: FormState, formData: FormData): Promise<FormState> {
  'use server'
  const email = formData.get('email') as string
  // ... validate and process
  return { success: true, message: 'Submitted!' }
}

// Client component using the action
'use client'
import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

function ContactForm() {
  const [state, formAction] = useActionState(submitForm, { success: false, message: '' })
  return (
    <form action={formAction}>
      <input name="email" type="email" required />
      <SubmitButton />
      {state.message && <p>{state.message}</p>}
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return <Button type="submit" disabled={pending}>{pending ? 'Sending...' : 'Submit'}</Button>
}
```

### useOptimistic — Instant UI Feedback

```typescript
'use client'
import { useOptimistic } from 'react'

function LikeButton({ initialCount, onLike }: { initialCount: number; onLike: () => Promise<number> }) {
  const [optimisticCount, setOptimisticCount] = useOptimistic(initialCount)

  async function handleLike() {
    setOptimisticCount(prev => prev + 1) // Instant UI update
    await onLike()                        // Server confirms
  }

  return <Button onClick={handleLike}>Likes: {optimisticCount}</Button>
}
```

### useTransition — Non-Blocking UI Updates

Use `useTransition` for state updates that should not block the UI (navigation, filtering large lists):

```typescript
'use client'
import { useTransition } from 'react'

function FilterPanel({ onFilterChange }: { onFilterChange: (filter: string) => void }) {
  const [isPending, startTransition] = useTransition()

  function handleChange(value: string) {
    startTransition(() => {
      onFilterChange(value) // Non-blocking — UI remains responsive
    })
  }

  return (
    <Select onValueChange={handleChange} disabled={isPending}>
      {isPending && <Spinner />}
    </Select>
  )
}
```

### useSyncExternalStore — Browser API Subscriptions

For subscribing to browser APIs (matchMedia, resize, scroll, online/offline), use `useSyncExternalStore` instead of `useState` + `useEffect`:

```typescript
import { useSyncExternalStore } from 'react'

function subscribe(callback: () => void) {
  const mql = window.matchMedia('(max-width: 767px)')
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getSnapshot() {
  return window.matchMedia('(max-width: 767px)').matches
}
function getServerSnapshot() {
  return false
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
```

### Deprecated Patterns — ABSOLUTE BAN

Any code using these patterns MUST be rewritten. No exceptions, no grandfathering.

| Deprecated                                       | Replacement                         | Severity   |
| ------------------------------------------------ | ----------------------------------- | ---------- |
| `useContext(Ctx)`                                | `use(Ctx)`                          | **BANNED** |
| `forwardRef`                                     | `ref` as a prop                     | **BANNED** |
| `React.memo()`                                   | React Compiler handles it           | **BANNED** |
| `useMemo()`                                      | React Compiler handles it           | **BANNED** |
| `useCallback()`                                  | React Compiler handles it           | **BANNED** |
| `React.lazy()`                                   | `next/dynamic`                      | **BANNED** |
| `import * as React from 'react'`                 | Named imports: `import { use } ...` | **BANNED** |
| String refs                                      | Callback or object refs             | **BANNED** |
| `defaultProps`                                   | JavaScript default parameters       | **BANNED** |
| `useState`+`useEffect` for browser subscriptions | `useSyncExternalStore`              | **BANNED** |

---

## State Management

### Philosophy

This is a **content-heavy marketing site**, not a SaaS app. Most pages are Server Components rendering CMS data. Client state is minimal and localized. The state management strategy reflects this:

| State Type     | Tool                 | When to Use                                        |
| -------------- | -------------------- | -------------------------------------------------- |
| Server data    | PayloadCMS Local API | All CMS content — fetch in Server Components       |
| URL state      | `nuqs`               | Filters, pagination, tabs, search — shareable URLs |
| Theme          | `next-themes`        | Light/dark mode toggle                             |
| Form state     | `react-hook-form`    | Complex forms with validation                      |
| Transient UI   | `useState`           | Modals, dropdowns, local toggle state              |
| Shared context | React Context        | Cross-component state within a subtree             |

### What We Do NOT Use (and Why)

- **Zustand/Jotai/Redux** — Overkill. This site has no complex client state graphs. Server Components handle data, forms handle input, URL handles navigation state.
- **TanStack Query** — Unnecessary. PayloadCMS Local API gives us server-side data fetching with zero network overhead. No client-side cache to manage.

### URL State with nuqs

All user-facing state that should survive page refresh or be shareable belongs in the URL:

```typescript
'use client'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'

function ProductFilters() {
  const [category, setCategory] = useQueryState('category', parseAsString)
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

  return (
    <>
      <Select value={category} onValueChange={setCategory} />
      <Pagination page={page} onPageChange={setPage} />
    </>
  )
}
```

### Rules

- **URL state** for anything the user should be able to bookmark or share (filters, pagination, search, tabs)
- **useState** for ephemeral UI state (modal open/close, dropdown visibility)
- **React Context** only when state must be shared across a component subtree AND it changes infrequently
- **NEVER** create a global store for data that could be fetched in a Server Component
- **NEVER** duplicate server data in client state — pass it as props from Server Components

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

### Suspense Boundaries (MANDATORY for Async Components)

Every async Server Component that fetches data MUST be wrapped in a `<Suspense>` boundary by its parent. This enables streaming and prevents the entire page from blocking.

```typescript
// CORRECT: Parent wraps async child in Suspense
import { Suspense } from 'react'

async function ProductsPage() {
  return (
    <div>
      <h1>Products</h1>
      <Suspense fallback={<ProductsSkeleton />}>
        <ProductList />
      </Suspense>
      <Suspense fallback={<TestimonialsSkeleton />}>
        <Testimonials />
      </Suspense>
    </div>
  )
}

// WRONG: No Suspense boundary — blocks entire page render
async function ProductsPage() {
  return (
    <div>
      <h1>Products</h1>
      <ProductList />   {/* If this is async, page blocks until it resolves */}
      <Testimonials />
    </div>
  )
}
```

### Preload on Hover/Focus (Links)

For internal navigation links that load heavy pages, preload data on hover or focus to eliminate perceived latency:

```typescript
import Link from 'next/link'

// next/link automatically prefetches on viewport intersection
// For additional data preloading, use route prefetching
<Link href="/products" prefetch={true}>Products</Link>
```

### `after()` for Non-Blocking Operations

Use `after()` from `next/server` for operations that should run after the response is sent (analytics, logging, cache warming):

```typescript
import { after } from 'next/server'

export default async function Page() {
  const data = await getData()

  after(async () => {
    await trackPageView('/products') // Runs AFTER response is sent
    await warmCache('products')
  })

  return <ProductsView data={data} />
}
```

### `React.cache()` for Per-Request Deduplication

When the same data is needed in multiple Server Components within a single request, use `React.cache()` to deduplicate:

```typescript
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'

// Deduplicated — called multiple times in the same request, fetches only once
export const getProducts = cache(async () => {
  const payload = await getPayload({ config })
  return payload.find({ collection: 'products', where: { status: { equals: 'published' } } })
})
```

---

## Next.js 16 Rules (MANDATORY)

### Proxy (NOT Middleware)

Next.js 16 renamed `middleware.ts` to `proxy.ts`. The file convention has changed:

- **File**: `src/proxy.ts` (NOT `src/middleware.ts`)
- **Export**: Named `proxy` function (NOT default export)
- The old `middleware.ts` convention is **DEPRECATED** and will show a warning

```typescript
// src/proxy.ts — Next.js 16 convention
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

export const config = {
  matcher: ['/((?!api|_next|_vercel|admin|.*\\..*).*)'],
}
```

**NEVER create a `middleware.ts` file.** If you see any references to `middleware.ts` in docs, code, or examples — they are outdated. Always use `proxy.ts`.

### NuqsAdapter (REQUIRED)

nuqs 2.x requires `NuqsAdapter` from `nuqs/adapters/next/app` wrapping the app in the provider stack. Without it, all `useQueryState` calls fail silently.

```typescript
// In providers/index.tsx
import { NuqsAdapter } from 'nuqs/adapters/next/app'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <NuqsAdapter>
      <NextIntlClientProvider>
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </NextIntlClientProvider>
    </NuqsAdapter>
  )
}
```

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
3. TypeScript type-check (full project, triggered by .ts/.tsx changes)
4. commitlint validates commit message

### Pre-push (Automatic)

1. TypeScript type-check
2. Unit tests (Vitest)
3. Dead code check (knip)

### CI Pipeline (GitHub Actions)

Every push to `main`/`develop` and every PR runs:

1. Lint → type-check → test → knip → format:check (quality gate)
2. Security audit (`pnpm audit --audit-level=high`)
3. Production build (requires quality gate to pass)

PRs to `main` additionally run Lighthouse CI (3 runs, asserts ≥95% all categories).

### Dead Code Detection (knip)

knip runs in pre-push hooks and CI. It catches:

- Unused files (orphaned components, utils)
- Unused dependencies in package.json
- Unused exports (dead public APIs)
- Unlisted dependencies (imported but not in package.json)

Run manually: `pnpm knip`. If knip reports false positives (foundation files not yet wired up), update `knip.config.ts` — never suppress findings by removing code that will be needed.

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
pnpm dev            # Start development server
pnpm build          # Production build
pnpm lint           # Run ESLint
pnpm lint:fix       # Fix auto-fixable lint issues
pnpm format         # Run Prettier
pnpm format:check   # Check formatting without modifying files
pnpm type-check     # TypeScript type checking
pnpm test           # Run unit tests
pnpm test:e2e       # Run E2E tests
pnpm knip           # Dead code & dependency detection
pnpm analyze        # Bundle analysis
pnpm generate:types # Generate PayloadCMS types
```
