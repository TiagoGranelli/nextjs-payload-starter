# Claude Code Instructions — Next.js + PayloadCMS Starter Kit

> Project-specific instructions for Claude Code. Read AGENTS.md for full technical context.

---

## Project Context

This is a **production-ready starter kit** for content-driven websites.
Built with **Next.js 16 + PayloadCMS 3 + Tailwind v4 + shadcn/ui**.
Deployed to **Vercel**. Content managed via **PayloadCMS admin panel**.

**This is designed for content-heavy marketing sites, NOT SaaS apps.**

---

## Before Making Any Change

1. Read `AGENTS.md` for architecture rules and conventions
2. Check `docs/specs/CODING_STANDARDS.md` for style guide
3. Check existing patterns in `src/` before creating new ones
4. Verify the change aligns with the project architecture

---

## Critical Rules

### Error Suppression (ZERO TOLERANCE)

- **NEVER** add `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, or `@ts-nocheck`
- **NEVER** use `as any` or unsafe type assertions to bypass errors
- **NEVER** change ESLint rules from `error` to `warn`/`off` to make code pass
- If an error is genuinely unfixable: **STOP**, explain why, propose the suppression, and **WAIT for human approval** before adding it
- See `AGENTS.md` → "Zero Tolerance for Suppressed Errors" for the full policy
- ESLint enforces that any `eslint-disable` comment MUST have a justification description
- Bare `eslint-disable` (without specifying a rule name) is an error

### ESLint Automated Enforcement

These AGENTS.md rules are **auto-enforced by ESLint** (will fail pre-commit, CI):

- File size < 400 lines (`max-lines`)
- No `useMemo`, `useCallback`, `React.memo()`, `React.lazy()`, `forwardRef`, `useContext` (`no-restricted-imports` + `no-restricted-syntax`)
- No `import * as React`, no `defaultProps` (`no-restricted-syntax`)
- No barrel imports from `@/components/ui` (`no-restricted-imports`)
- No Zustand, Jotai, Redux, TanStack Query (`no-restricted-imports`)
- ESLint-disable comments require justification (`eslint-comments/require-description`)

### TypeScript

- `strict: true` — zero tolerance for type safety shortcuts
- NEVER use: `as any`, `@ts-ignore`, `@ts-expect-error`
- Use `type` imports: `import type { X } from '...'`

### React Compiler (ABSOLUTE BAN on Manual Memoization)

React Compiler is enabled (`reactCompiler: true` in `next.config.ts`). It handles all memoization automatically.

- **BANNED**: `React.memo()`, `useMemo()`, `useCallback()`, `React.lazy()`
- **BANNED**: `import * as React from 'react'` — use named imports only
- **BANNED**: `forwardRef` — use `ref` as a regular prop (React 19)
- **BANNED**: `useContext()` — use `use()` hook instead (React 19)
- **BANNED**: `useState`+`useEffect` for browser subscriptions — use `useSyncExternalStore`
- Just write plain code — the compiler optimizes it
- Use `next/dynamic` instead of `React.lazy()` for code splitting
- If you see ANY of these patterns in custom code, **remove them immediately**

### React 19 Patterns (MANDATORY — STRICT ENFORCEMENT)

- `use(Context)` instead of `useContext(Context)` — `use()` can be called conditionally unlike `useContext`
- `ref` as a regular prop — no `forwardRef` (BANNED)
- `useActionState` + `useFormStatus` for form handling
- `useOptimistic` for instant UI feedback
- `useTransition` for non-blocking UI updates (filtering, navigation)
- `useSyncExternalStore` for browser API subscriptions (matchMedia, resize, scroll)
- `defaultProps` → JavaScript default parameters
- See `AGENTS.md` → "React 19 + React Compiler Rules" for full examples

### Next.js 16 Patterns (MANDATORY)

- **Proxy, NOT middleware**: Use `src/proxy.ts` with named `proxy` export. NEVER create `middleware.ts`.
- **NuqsAdapter**: Required in provider stack — `NuqsAdapter` from `nuqs/adapters/next/app` wraps the app. Without it, `useQueryState` fails silently.
- **Suspense boundaries**: Every async Server Component MUST be wrapped in `<Suspense>` by its parent
- **`after()`**: Use `after()` from `next/server` for non-blocking post-response operations (analytics, logging)
- **`React.cache()`**: Use for per-request data deduplication across Server Components
- **Preloading**: `next/link` with `prefetch={true}` for navigation preloading

### File Size and Single Responsibility

- Every file must be **< 400 lines** — no exceptions
- Every component does **ONE thing**: data fetching OR state+interaction OR rendering
- Data fetching → Server Component (page/layout)
- State + interaction → Client Component (leaf)
- Pure rendering → Separate component file
- Business logic → `src/lib/`; hooks → `src/hooks/`

### State Management

- **PayloadCMS Local API** — all CMS data (Server Components)
- **nuqs** — URL state (filters, pagination, tabs, search)
- **next-themes** — light/dark mode
- **react-hook-form** — complex forms
- **useState** — ephemeral UI (modals, toggles)
- **React Context** — cross-component state (infrequent changes only)
- **NOT USED**: Zustand, Jotai, Redux, TanStack Query (overkill for content site)
- Never duplicate server data in client state — pass as props from Server Components

### Components

- Server Components by default (no `'use client'` unless needed)
- Named exports for components, default exports for pages
- Always accept `className` prop on visual components
- Use `cn()` from `@/lib/utils` for class merging

### Styling

- Semantic tokens ONLY: `bg-background`, `text-foreground`, `border-border`
- NEVER raw colors: `bg-white`, `text-black`, `bg-gray-100`
- Mobile-first responsive design
- Tailwind v4 CSS-first config (no `tailwind.config.js`)

### Environment Variables

- **NEVER** use `process.env.X` directly — always import from `@/lib/env`
- `import { env } from '@/lib/env'` gives type-safe, Zod-validated variables
- New env vars must be added to `src/lib/env.ts` (Zod schema) + `.env.example`
- `NEXT_PUBLIC_*` vars also need `experimental__runtimeEnv` entry in `env.ts`
- CI uses `SKIP_ENV_VALIDATION=1` to bypass validation where server vars aren't available

### Data Fetching

- PayloadCMS Local API in Server Components (direct DB access)
- `Promise.all()` for parallel fetches (no waterfalls)
- NEVER fetch `/api/...` from Server Components

### Animations

- ALWAYS check `useReducedMotion()`
- Only animate `transform` and `opacity`
- Duration: 150-300ms (never > 400ms for UI)
- Use constants from `@/lib/animations`

### Performance

- `next/image` for ALL images (never `<img>`)
- `next/font` for ALL fonts (never `<link>`)
- Dynamic import for components > 50KB
- NO barrel imports — import from specific files
- NO `console.log` in production code

### PayloadCMS

- Collections in `src/collections/` (one file per collection)
- Globals in `src/globals/`
- Reusable fields in `src/payload/fields/`
- Access control in `src/access/`
- Always use `localized: true` on content fields

### i18n

- UI strings from `src/i18n/messages/en.json`
- CMS content uses PayloadCMS localization
- Use `useTranslations()` (client) or `getTranslations()` (server)

### Naming Convention (ESLint Enforced)

- `@typescript-eslint/naming-convention` is active with `error` severity
- Variables/functions: `camelCase` or `UPPER_CASE`
- Types/interfaces/enums: `PascalCase`
- Boolean variables: must start with `is`, `has`, `should`, `can`, `will`, `did`
- Properties are unconstrained (external APIs, CSS vars, configs)

### Git

- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, etc.
- **Pre-commit**: ESLint --fix + Prettier --write + TypeScript type-check on staged files
- **Pre-push**: type-check + unit tests + knip (dead code check)
- **CI pipeline**: lint → type-check → test → knip → format:check → security audit → build
- **Lighthouse CI**: Runs on PRs to `main` (3 runs, asserts ≥95% all categories)
- **Dependabot**: Weekly automated PRs for npm + GitHub Actions updates
- Branch naming: `feature/your-feature`, `fix/your-fix`

---

## File Locations

| What                      | Where                                                     |
| ------------------------- | --------------------------------------------------------- |
| Pages/Routes              | `src/app/(frontend)/[locale]/`                            |
| PayloadCMS Admin          | `src/app/(payload)/`                                      |
| Preview Endpoint          | `src/app/preview/route.ts`                                |
| Exit Preview Endpoint     | `src/app/exit-preview/route.ts`                           |
| Global Error Boundary     | `src/app/global-error.tsx`                                |
| Loading Skeleton          | `src/app/(frontend)/[locale]/loading.tsx`                 |
| UI Components             | `src/components/ui/` (shadcn — don't modify)              |
| Layout Components         | `src/components/layout/` (JsonLd, RefreshRouteOnSave)     |
| CMS Block Components      | `src/components/blocks/`                                  |
| Form Components           | `src/components/forms/`                                   |
| Animation Components      | `src/components/motion/`                                  |
| Hooks                     | `src/hooks/`                                              |
| Env Validation            | `src/lib/env.ts`                                          |
| Structured Data (JSON-LD) | `src/lib/structured-data.ts`                              |
| Utilities                 | `src/lib/`                                                |
| Types                     | `src/types/`                                              |
| Collections               | `src/collections/`                                        |
| Globals                   | `src/globals/`                                            |
| Translations              | `src/i18n/messages/`                                      |
| Instrumentation (Sentry)  | `src/instrumentation.ts`, `src/instrumentation-client.ts` |
| Sentry Server Config      | `sentry.server.config.ts` (project root)                  |
| Sentry Edge Config        | `sentry.edge.config.ts` (project root)                    |
| Tests                     | `tests/`                                                  |
| Specs                     | `docs/specs/`                                             |

---

## Commands

```bash
pnpm dev            # Dev server (http://localhost:3100)
pnpm build          # Production build
pnpm lint           # Lint check
pnpm lint:fix       # Auto-fix lint
pnpm format         # Format with Prettier
pnpm format:check   # Check formatting
pnpm type-check     # TypeScript check
pnpm test           # Unit tests (Vitest)
pnpm test:e2e       # E2E tests (Playwright)
pnpm knip           # Dead code & dependency detection
pnpm generate:types # Regenerate PayloadCMS types
pnpm analyze        # Bundle analysis
```

---

## Environment Variables

All validated via `@t3-oss/env-nextjs` in `src/lib/env.ts`. **Use `env.X` not `process.env.X`.**

Required in `.env.local`:

```
DATABASE_URI              # PostgreSQL connection string
POSTGRES_URL              # Vercel Postgres URL
PAYLOAD_SECRET            # JWT secret (32+ chars)
BLOB_READ_WRITE_TOKEN     # Vercel Blob token
NEXT_PUBLIC_SITE_URL      # Public URL
```

Optional:

```
PREVIEW_SECRET            # Draft mode preview secret (16+ chars)
SENTRY_AUTH_TOKEN         # Sentry auth token (source maps)
SENTRY_ORG                # Sentry organization slug
SENTRY_PROJECT            # Sentry project slug
NEXT_PUBLIC_SENTRY_DSN    # Sentry DSN (opt-in — disabled without this)
```

---

## Spec Documents

- `docs/specs/PRD.md` — Full project requirements
- `docs/specs/TECH_SPEC.md` — Architecture & technical decisions
- `docs/specs/PERFORMANCE_SPEC.md` — Lighthouse 100/100 strategy
- `docs/specs/CODING_STANDARDS.md` — Code style & conventions
- `docs/specs/FOUNDATION_SETUP.md` — Setup instructions
