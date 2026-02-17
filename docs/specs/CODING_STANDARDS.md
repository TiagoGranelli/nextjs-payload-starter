# Scorechain - Coding Standards & Conventions

> **Version**: 1.0.0
> **Date**: February 17, 2026

---

## 1. TypeScript Rules

### 1.1 Strict Mode (Non-Negotiable)

All strict flags are enabled. Zero tolerance for type safety shortcuts.

```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "noImplicitOverride": true,
  "noPropertyAccessFromIndexSignature": true
}
```

### 1.2 Type Safety Rules

| Rule                   | Enforcement                                                 |
| ---------------------- | ----------------------------------------------------------- |
| `as any`               | **BANNED** - Always find the correct type                   |
| `@ts-ignore`           | **BANNED** - Fix the type error instead                     |
| `@ts-expect-error`     | **BANNED** - No suppressions allowed                        |
| `as unknown as T`      | **BANNED** - Indicates wrong approach                       |
| Non-null assertion `!` | **DISCOURAGED** - Use optional chaining or type guards      |
| Type assertions `as T` | **MINIMIZED** - Only when TypeScript cannot infer correctly |

### 1.3 Naming Conventions

| Entity                | Convention                                          | Example                             |
| --------------------- | --------------------------------------------------- | ----------------------------------- |
| Components            | PascalCase                                          | `ProductCard.tsx`                   |
| Hooks                 | camelCase with `use` prefix                         | `useMediaQuery.ts`                  |
| Utilities             | camelCase                                           | `formatDate.ts`                     |
| Constants             | SCREAMING_SNAKE_CASE                                | `MAX_RETRIES`                       |
| Types/Interfaces      | PascalCase                                          | `ProductData`                       |
| Enums                 | PascalCase members                                  | `Status.Published`                  |
| CSS variables         | kebab-case                                          | `--primary-foreground`              |
| Files                 | kebab-case for utilities, PascalCase for components | `format-date.ts`, `ProductCard.tsx` |
| Directories           | kebab-case                                          | `blog-posts/`                       |
| Collections (Payload) | kebab-case slug                                     | `blog-posts`                        |

### 1.4 Import Order

Enforced by ESLint `eslint-plugin-import-x`:

```typescript
// 1. React/Next.js
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

// 2. External packages
import { motion } from 'motion/react'
import { z } from 'zod'

// 3. Internal aliases (@/*)
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// 4. Relative imports
import { ProductFeatures } from './ProductFeatures'

// 5. Type-only imports (always last in their group)
import type { Product } from '@/types/payload-types'
```

### 1.5 Export Patterns

```typescript
// Components: Named exports ONLY (no default)
export function ProductCard({ product }: ProductCardProps) { ... }

// Pages: Default exports (Next.js convention)
export default function ProductPage() { ... }

// Utilities: Named exports
export function formatDate(date: Date): string { ... }

// Types: Named exports with 'type' keyword
export type { ProductCardProps }

// Constants: Named exports
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL
```

---

## 2. React & Next.js Conventions

### 2.1 Component Structure

```typescript
// 1. 'use client' directive (if needed) - FIRST LINE
'use client'

// 2. Imports (ordered as above)
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { ComponentProps } from 'react'

// 3. Types
interface ProductCardProps {
  product: Product
  className?: string
}

// 4. Component definition (named export)
export function ProductCard({ product, className }: ProductCardProps) {
  // 5. Hooks first
  const [isExpanded, setIsExpanded] = useState(false)

  // 6. Derived state / computations
  const formattedDate = formatDate(product.publishedAt)

  // 7. Event handlers
  function handleToggle() {
    setIsExpanded((prev) => !prev)
  }

  // 8. Early returns (loading, error states)
  if (!product) return null

  // 9. Render
  return (
    <article className={cn('rounded-lg border p-4', className)}>
      {/* ... */}
    </article>
  )
}
```

### 2.2 Server vs Client Components

```typescript
// SERVER COMPONENT (default - no directive)
// Can: fetch data, access DB, read env vars, use async/await
// Cannot: use hooks, event handlers, browser APIs
async function ProductList() {
  const products = await getProducts()
  return (
    <div>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}

// CLIENT COMPONENT (explicit directive)
// Can: use hooks, event handlers, browser APIs
// Cannot: be async, directly access DB
'use client'

function InteractiveFilter() {
  const [filter, setFilter] = useState('')
  return <input value={filter} onChange={(e) => setFilter(e.target.value)} />
}
```

### 2.3 Data Fetching

```typescript
// CORRECT: Fetch in Server Components using Payload Local API
import { getPayload } from 'payload'
import config from '@payload-config'

async function getProducts() {
  const payload = await getPayload({ config })
  return payload.find({
    collection: 'products',
    where: { status: { equals: 'published' } },
    sort: 'title',
  })
}

// CORRECT: Parallel fetching
async function ProductPage() {
  const [product, relatedProducts] = await Promise.all([getProduct(slug), getRelatedProducts(slug)])
  // ...
}

// WRONG: Sequential fetching (waterfall)
async function ProductPage() {
  const product = await getProduct(slug) // Wait...
  const related = await getRelatedProducts(product.id) // Then wait...
}
```

### 2.4 Error Handling

```typescript
// Use error boundaries (error.tsx)
// src/app/(frontend)/[locale]/products/[slug]/error.tsx
'use client'

export default function ProductError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div role="alert">
      <h2>Something went wrong</h2>
      <button onClick={reset}>Try again</button>
    </div>
  )
}

// Use not-found.tsx for 404s
// src/app/(frontend)/[locale]/products/[slug]/not-found.tsx
import { notFound } from 'next/navigation'

async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug)
  if (!product) notFound()
  // ...
}
```

---

## 3. CSS & Tailwind Conventions

### 3.1 Class Ordering

Enforced by `prettier-plugin-tailwindcss`:

```typescript
// Classes are auto-sorted by Prettier
<div className="flex items-center gap-4 rounded-lg border bg-card p-4 shadow-sm transition-colors hover:bg-accent" />
```

### 3.2 The `cn()` Utility

```typescript
// src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Usage: Merge Tailwind classes safely
<div className={cn(
  'flex items-center gap-2',
  isActive && 'bg-primary text-primary-foreground',
  className // Allow parent override
)} />
```

### 3.3 Responsive Design

```typescript
// Mobile-first approach
<div className="
  flex flex-col gap-4          // Mobile (default)
  md:flex-row md:gap-6         // Tablet (768px+)
  lg:gap-8                     // Desktop (1024px+)
  xl:max-w-7xl xl:mx-auto      // Large desktop (1280px+)
" />

// Breakpoints (Tailwind v4 defaults):
// sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px
```

### 3.4 Theme Colors

```typescript
// ALWAYS use semantic color tokens, NEVER raw colors
// CORRECT
<div className="bg-background text-foreground border-border" />
<button className="bg-primary text-primary-foreground hover:bg-primary/90" />
<p className="text-muted-foreground" />

// WRONG
<div className="bg-white text-black dark:bg-gray-900 dark:text-white" />
<button className="bg-blue-600 text-white" />
```

### 3.5 Spacing System

```typescript
// Use Tailwind spacing scale consistently
// 4px base unit: 1=4px, 2=8px, 3=12px, 4=16px, 6=24px, 8=32px

// Section padding
<section className="px-4 py-12 md:px-6 md:py-16 lg:py-24" />

// Card padding
<div className="p-4 md:p-6" />

// Consistent gaps
<div className="flex flex-col gap-4 md:gap-6" />
```

---

## 4. File & Folder Conventions

### 4.1 Co-location

```
src/app/(frontend)/[locale]/products/
+-- page.tsx                    # Products listing page
+-- loading.tsx                 # Loading state
+-- error.tsx                   # Error boundary
+-- [slug]/
|   +-- page.tsx                # Product detail page
|   +-- loading.tsx
|   +-- not-found.tsx
```

### 4.2 Component File Structure

```
src/components/
+-- ui/                         # shadcn/ui components (auto-generated)
|   +-- button.tsx
|   +-- card.tsx
|   +-- dialog.tsx
+-- layout/                     # Layout components
|   +-- Header.tsx
|   +-- Footer.tsx
|   +-- Breadcrumbs.tsx
|   +-- Container.tsx
+-- blocks/                     # CMS content blocks
|   +-- HeroBlock.tsx
|   +-- FeatureGrid.tsx
|   +-- TestimonialSection.tsx
+-- forms/                      # Form components
|   +-- ContactForm.tsx
|   +-- DemoBookingForm.tsx
+-- motion/                     # Animation wrappers
|   +-- MotionProvider.tsx
|   +-- FadeIn.tsx
|   +-- StaggerChildren.tsx
```

### 4.3 Payload Collections

```
src/collections/
+-- Pages.ts
+-- Products.ts
+-- Services.ts
+-- BlogPosts.ts
+-- BlogCategories.ts
+-- GlossaryEntries.ts
+-- Partners.ts
+-- CaseStudies.ts
+-- TeamMembers.ts
+-- Testimonials.ts
+-- Jobs.ts
+-- Media.ts
+-- Users.ts
```

---

## 5. Git Workflow

### 5.1 Branch Strategy

```
main                    # Production-ready code
+-- develop             # Integration branch
    +-- feature/SC-xxx  # Feature branches
    +-- fix/SC-xxx      # Bug fixes
    +-- chore/SC-xxx    # Maintenance
```

### 5.2 Conventional Commits

Enforced by `commitlint`:

```
feat: add product listing page
fix: resolve CLS issue on mobile hero
chore: update dependencies
docs: add API documentation
style: format with prettier
refactor: extract product card component
test: add unit tests for date utility
perf: optimize image loading strategy
ci: add Lighthouse CI step
```

Format: `<type>(<scope>): <description>`

Types: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `test`, `perf`, `ci`, `build`, `revert`

### 5.3 Pre-commit Hooks

```javascript
// lint-staged.config.mjs
export default {
  '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
  '*.{css,json,md}': ['prettier --write'],
}
```

Husky runs on every commit:

1. `lint-staged` - Format and lint staged files
2. `commitlint` - Validate commit message format

### 5.4 PR Requirements

- [ ] PR title follows conventional commit format
- [ ] All CI checks pass (lint, type-check, build, test)
- [ ] No `console.log` statements
- [ ] No TypeScript suppressions
- [ ] Lighthouse scores maintained
- [ ] Accessibility requirements met

---

## 6. ESLint Configuration

### eslint.config.mjs (Flat Config)

```javascript
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import importX from 'eslint-plugin-import-x'
import tailwindcss from 'eslint-plugin-tailwindcss'
import nextPlugin from '@next/eslint-plugin-next'

export default tseslint.config(
  // Ignores
  { ignores: ['.next/', 'node_modules/', 'dist/', '*.config.*'] },

  // Base
  js.configs.recommended,

  // TypeScript
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // React
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  { plugins: { 'react-hooks': reactHooks }, rules: reactHooks.configs.recommended.rules },

  // Accessibility
  jsxA11y.flatConfigs.strict,

  // Imports
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,

  // Tailwind
  ...tailwindcss.configs['flat/recommended'],

  // Next.js
  { plugins: { '@next/next': nextPlugin }, rules: nextPlugin.configs.recommended.rules },

  // Custom rules
  {
    rules: {
      // TypeScript
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unnecessary-condition': 'error',

      // React
      'react/prop-types': 'off',
      'react/self-closing-comp': 'error',
      'react/jsx-no-leaked-render': 'error',

      // Imports
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc' },
        },
      ],
      'import-x/no-duplicates': 'error',

      // General
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
)
```

---

## 7. Testing Conventions

### 7.1 File Naming

```
tests/
+-- unit/
|   +-- lib/
|   |   +-- format-date.test.ts     # Unit test for utility
|   +-- components/
|       +-- ProductCard.test.tsx      # Component test
+-- integration/
|   +-- api/
|       +-- products.test.ts         # API integration test
+-- e2e/
    +-- products.spec.ts             # E2E test
```

### 7.2 Test Structure

```typescript
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('ProductCard', () => {
  it('renders product title', () => {
    render(<ProductCard product={mockProduct} />)
    expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument()
  })

  it('shows published date in correct format', () => {
    render(<ProductCard product={mockProduct} />)
    expect(screen.getByText('Feb 17, 2026')).toBeInTheDocument()
  })
})
```

---

## 8. Documentation Conventions

### Code Comments

```typescript
// CORRECT: Explain WHY, not WHAT
// Offset by 1 because PayloadCMS pagination is 1-indexed
const page = searchParams.page ? Number(searchParams.page) : 1

// WRONG: Obvious comment
// Set the page number
const page = 1

// CORRECT: Document non-obvious behavior
/**
 * Returns published products sorted by title.
 * Uses PayloadCMS Local API for zero-latency access.
 * Results are cached via ISR with 5-minute revalidation.
 */
async function getProducts() { ... }
```

### JSDoc for Public APIs

```typescript
/**
 * Generates SEO metadata for a page.
 *
 * @param title - Page title (will be suffixed with " | Scorechain")
 * @param description - Meta description (max 160 chars)
 * @param path - URL path (e.g., "/products/screening")
 * @returns Next.js Metadata object
 */
export function generatePageMetadata({ title, description, path }: MetadataInput): Metadata {
  // ...
}
```
