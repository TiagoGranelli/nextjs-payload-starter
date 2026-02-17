# Scorechain Website

A ground-up rebuild of the [Scorechain](https://www.scorechain.com) corporate website — blockchain analytics and compliance — using a modern, performance-first stack. The project prioritizes engineering quality, strict type safety, and Lighthouse 100/100 scores across all metrics.

## Why This Stack

The old Scorechain site was built on Webflow. It works, but it doesn't scale well for a company with 6 products, 3 service tiers, 440+ glossary entries, multiple blog categories, and growing international ambitions. This rebuild addresses that with a stack chosen for specific reasons:

- **Next.js 16** — App Router with React Server Components means most of the site ships zero JavaScript to the browser. Turbopack makes dev iteration instant. Built-in image optimization, font loading, and metadata APIs handle the performance grunt work.
- **React 19 + React Compiler** — Server Components by default. Client components only where interactivity demands it. The React Compiler is enabled, handling all memoization automatically — no `useMemo`, `useCallback`, or `React.memo` anywhere in the codebase.
- **PayloadCMS 3** — Runs _inside_ Next.js as a plugin (not a separate service). The admin panel, REST API, and the public site all live in the same deployment. Content editors get a real CMS; developers get type-safe data access via the Local API with zero network overhead. Includes Draft Mode with Live Preview for real-time content editing.
- **Tailwind CSS v4** — CSS-first configuration (no `tailwind.config.js`). Theme defined directly in CSS via `@theme` blocks. Smaller runtime, faster builds.
- **shadcn/ui** — All 56 components installed. Not a dependency — the source code lives in the project (`src/components/ui/`). Full control over every component, no version lock-in.
- **Framer Motion (motion)** — GPU-accelerated animations with mandatory `prefers-reduced-motion` support. Loaded lazily via `LazyMotion` to keep bundle size minimal.
- **Remotion** — Programmatic video generation in React. Used for product demos and marketing content that can be updated as easily as a component.
- **next-intl** — Internationalization ready from day one. English only for now, but the architecture supports adding languages without restructuring.
- **@t3-oss/env-nextjs** — Type-safe environment variable validation with Zod schemas. Every `process.env` access goes through a validated, typed module. Missing or malformed variables fail at build time, not in production.
- **Sentry** — Error monitoring and performance tracing. Opt-in via `NEXT_PUBLIC_SENTRY_DSN`. Covers server, edge, and client runtimes with Session Replay for debugging production issues.
- **Vercel Analytics + Speed Insights** — Real User Monitoring with Core Web Vitals breakdown. Zero-config on Vercel deployments.
- **schema-dts** — Type-safe JSON-LD structured data. Helper functions generate Organization, WebSite, BreadcrumbList, Article, and FAQPage schemas for SEO.
- **pnpm** — Fast, disk-efficient package manager. Strict dependency resolution prevents phantom dependencies.

## Prerequisites

| Tool    | Version | Why                                   |
| ------- | ------- | ------------------------------------- |
| Node.js | >= 20.x | Required by Next.js 16 and modern ESM |
| pnpm    | >= 10.x | Enforced — npm and yarn will not work |

Node version is enforced via `.nvmrc`, `.node-version`, and `engines` in `package.json`. pnpm is enforced via `packageManager` field and a `preinstall` script that blocks npm/yarn.

If you use [nvm](https://github.com/nvm-sh/nvm), [fnm](https://github.com/Schniz/fnm), or [mise](https://mise.jdx.dev/), the correct Node version will be picked up automatically:

```bash
nvm use        # or fnm use, or mise install
```

## Getting Started

### 1. Clone and install

```bash
git clone <repo-url>
cd scorechain-payloadcms
pnpm install
```

### 2. Set up environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

All environment variables are validated at build time using `@t3-oss/env-nextjs` with Zod schemas. If a required variable is missing or malformed, the build fails immediately with a clear error message. Always access env vars via `import { env } from '@/lib/env'` — never `process.env` directly.

Required variables:

| Variable                | Description                       | Example                               |
| ----------------------- | --------------------------------- | ------------------------------------- |
| `DATABASE_URI`          | PostgreSQL connection string      | `postgres://user:pass@host:5432/db`   |
| `POSTGRES_URL`          | Vercel Postgres URL               | Same as above for local dev           |
| `PAYLOAD_SECRET`        | JWT encryption secret (32+ chars) | Any random string, min 32 characters  |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage token         | From Vercel dashboard → Storage       |
| `NEXT_PUBLIC_SITE_URL`  | Public site URL                   | `http://localhost:3100` for local dev |

Optional variables:

| Variable                 | Description                                | Example                                  |
| ------------------------ | ------------------------------------------ | ---------------------------------------- |
| `PREVIEW_SECRET`         | Draft mode preview secret (16+ chars)      | Any random string, min 16 characters     |
| `SENTRY_AUTH_TOKEN`      | Sentry auth token for source map uploads   | `sntrys_...` from Sentry dashboard       |
| `SENTRY_ORG`             | Sentry organization slug                   | `your-org`                               |
| `SENTRY_PROJECT`         | Sentry project slug                        | `scorechain-website`                     |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN (Sentry is disabled without it) | `https://...@...ingest.us.sentry.io/...` |

For local development without a database, the site will still build and serve static pages. The PayloadCMS admin panel requires a PostgreSQL connection. In CI environments where server env vars aren't available, set `SKIP_ENV_VALIDATION=1` to bypass build-time validation.

### 3. Start the dev server

```bash
pnpm dev
```

This starts the Next.js dev server with Turbopack at [http://localhost:3100](http://localhost:3100).

- **Public site**: [http://localhost:3100/en](http://localhost:3100/en)
- **CMS admin**: [http://localhost:3100/admin](http://localhost:3100/admin) (requires database)

## Project Structure

```
scorechain-payloadcms/
├── src/
│   ├── app/
│   │   ├── (frontend)/[locale]/   # Public website (locale-prefixed routes)
│   │   │   └── loading.tsx        # Suspense streaming skeleton
│   │   ├── (payload)/             # PayloadCMS admin panel + REST API
│   │   ├── preview/route.ts       # Draft mode preview endpoint
│   │   ├── exit-preview/route.ts  # Exit draft mode endpoint
│   │   ├── layout.tsx             # Root layout (metadata, global CSS)
│   │   └── global-error.tsx       # Sentry React error boundary
│   ├── collections/               # PayloadCMS collection definitions
│   ├── globals/                   # PayloadCMS global settings
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components (managed by CLI)
│   │   ├── layout/                # Header, Footer, JsonLd, RefreshRouteOnSave
│   │   ├── blocks/                # CMS content block renderers
│   │   ├── forms/                 # Form components
│   │   ├── motion/                # Animation wrapper components
│   │   ├── providers/             # Context providers (theme, motion, i18n)
│   │   └── remotion/              # Remotion video player components
│   ├── hooks/                     # Custom React hooks
│   ├── lib/
│   │   ├── env.ts                 # Type-safe env validation (@t3-oss/env-nextjs + Zod)
│   │   ├── structured-data.ts     # JSON-LD helper functions (schema-dts)
│   │   ├── utils.ts               # cn() utility
│   │   └── metadata.ts            # Default metadata configuration
│   ├── styles/globals.css         # Tailwind v4 theme + shadcn CSS variables
│   ├── i18n/                      # Internationalization config + messages
│   ├── access/                    # PayloadCMS access control functions
│   ├── payload/                   # PayloadCMS hooks, custom fields, blocks
│   ├── types/                     # Shared TypeScript types
│   ├── instrumentation.ts         # Next.js instrumentation (Sentry server/edge)
│   └── instrumentation-client.ts  # Sentry client-side init (Session Replay)
├── sentry.server.config.ts        # Sentry server runtime configuration
├── sentry.edge.config.ts          # Sentry edge runtime configuration
├── tests/
│   ├── unit/                      # Vitest unit tests
│   ├── integration/               # Integration tests
│   └── e2e/                       # Playwright end-to-end tests
├── docs/specs/                    # Architecture specs and PRDs
├── public/                        # Static assets
└── [config files]                 # See "Tooling" section below
```

### Route Groups

The app uses Next.js [route groups](https://nextjs.org/docs/app/building-your-application/routing/route-groups) to separate concerns:

- **`(frontend)`** — The public-facing website. All routes are prefixed with a locale segment (`/en/`, `/fr/`, etc.). Server Components by default.
- **`(payload)`** — The PayloadCMS admin panel and REST API. Auto-generated — do not edit files here directly.

## Available Commands

| Command               | Description                               |
| --------------------- | ----------------------------------------- |
| `pnpm dev`            | Start dev server with Turbopack           |
| `pnpm build`          | Production build                          |
| `pnpm start`          | Start production server                   |
| `pnpm lint`           | Run ESLint checks                         |
| `pnpm lint:fix`       | Auto-fix ESLint issues                    |
| `pnpm format`         | Format all files with Prettier            |
| `pnpm format:check`   | Check formatting without modifying files  |
| `pnpm type-check`     | Run TypeScript type checking              |
| `pnpm test`           | Run unit tests (Vitest)                   |
| `pnpm test:watch`     | Run tests in watch mode                   |
| `pnpm test:coverage`  | Run tests with coverage report            |
| `pnpm test:e2e`       | Run end-to-end tests (Playwright)         |
| `pnpm test:e2e:ui`    | Run E2E tests with Playwright UI          |
| `pnpm knip`           | Dead code and unused dependency detection |
| `pnpm generate:types` | Regenerate PayloadCMS TypeScript types    |
| `pnpm analyze`        | Build with bundle analyzer                |

## Tooling

Every tool in this project was chosen deliberately, not because it's popular but because it solves a specific problem:

### Code Quality

- **TypeScript** — Strict mode enabled with all strict flags. No `any` types, no `@ts-ignore`. Type safety is non-negotiable.
- **ESLint 9** — Flat config with `strictTypeChecked` + `stylisticTypeChecked` rulesets, React hooks, jsx-a11y accessibility, and import ordering. Runs on save and pre-commit.
- **Prettier** — Consistent formatting with Tailwind CSS class sorting via `prettier-plugin-tailwindcss`. Runs on save and pre-commit.

### ESLint Automated Enforcement

Beyond standard linting, ESLint enforces architecture rules from `AGENTS.md` that would otherwise be documentation-only:

| What's Enforced                         | How                                                                                                 |
| --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| File size < 400 lines                   | `max-lines` rule (blank lines and comments excluded)                                                |
| No manual memoization                   | `no-restricted-imports` bans `useMemo`, `useCallback`, `memo` from `react`                          |
| No deprecated React patterns            | `no-restricted-imports` bans `useContext`, `forwardRef`, `lazy` from `react`                        |
| No `React.memo()`, `React.lazy()`, etc. | `no-restricted-syntax` catches `React.X()` call patterns                                            |
| No `import * as React`                  | `no-restricted-syntax` catches namespace imports                                                    |
| No `defaultProps`                       | `no-restricted-syntax` catches `Component.defaultProps` assignments                                 |
| No barrel imports                       | `no-restricted-imports` blocks `@/components/ui` (must import specific files)                       |
| No forbidden state libraries            | `no-restricted-imports` blocks `zustand`, `jotai`, `@reduxjs/toolkit`, `@tanstack/react-query`      |
| ESLint-disable requires justification   | `eslint-comments/require-description` forces a reason on every suppression                          |
| No blanket disables                     | `eslint-comments/no-unlimited-disable` blocks bare `eslint-disable` without rule names              |
| Naming conventions                      | `@typescript-eslint/naming-convention` enforces camelCase vars, PascalCase types, prefixed booleans |

These rules cannot be bypassed without failing the pre-commit hook and CI pipeline.

### Environment Validation

Environment variables are validated at build time using [`@t3-oss/env-nextjs`](https://env.t3.gg/) with Zod schemas. The validation module lives at `src/lib/env.ts`. Missing or malformed variables produce clear error messages instead of cryptic runtime failures. See the "Getting Started" section for the full variable list.

### Editor Integration

The `.vscode/` directory contains project settings that enable:

- **Format on save** — Prettier formats your code every time you save
- **ESLint auto-fix on save** — Fixable lint issues are corrected automatically
- **Recommended extensions** — Open the project and VS Code will suggest the right extensions

If you use a different editor, the `.editorconfig` file covers the basics (indentation, line endings, final newlines).

### Git Hooks

Powered by [Husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/lint-staged/lint-staged):

- **Pre-commit** — Runs ESLint `--fix` and Prettier `--write` on staged files. TypeScript type-check runs on the full project when `.ts`/`.tsx` files are staged. Broken code doesn't make it into commits.
- **Pre-push** — Runs TypeScript type-check, unit tests (Vitest), and dead code detection (knip). Prevents pushing code that fails quality gates.
- **Commit message** — Enforced via [commitlint](https://commitlint.js.org/) with the [Conventional Commits](https://www.conventionalcommits.org/) standard.

Valid commit messages:

```
feat(products): add product listing page
fix(hero): resolve CLS issue on mobile
chore(deps): update PayloadCMS to 3.77
docs(readme): add deployment instructions
perf(images): optimize hero image loading
```

### Dead Code Detection

[knip](https://knip.dev/) runs in pre-push hooks and CI. It catches unused files, unused dependencies, unused exports, and unlisted dependencies. Run manually with `pnpm knip`. If knip reports false positives for foundation files not yet wired into pages, update `knip.config.ts` — never suppress findings by removing code that will be needed.

### CI Pipeline

GitHub Actions runs on every push to `main`/`develop` and every PR:

1. **Quality gate** — lint → type-check → test → knip → format:check (all must pass)
2. **Security audit** — `pnpm audit --audit-level=high`
3. **Production build** — requires the quality gate to pass first
4. **Lighthouse CI** — Runs on PRs to `main` (3 runs, asserts ≥95% on all categories)
5. **Dependabot** — Weekly automated PRs for npm and GitHub Actions dependency updates

### Testing

- **Unit tests** — [Vitest](https://vitest.dev/) with [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) and jsdom. Fast, ESM-native, compatible with the project's module system.
- **E2E tests** — [Playwright](https://playwright.dev/) configured for Chrome desktop and mobile viewports. Tests real user flows in a real browser.

The testing infrastructure is in place. Tests are written as features are built.

## Architecture Decisions

### Server Components First

Every component is a React Server Component unless it specifically needs client-side interactivity. This means:

- Pages don't ship JavaScript to the browser unless they have to
- Data fetching happens on the server with direct database access (no API round-trips)
- `'use client'` is pushed down to the smallest leaf component that needs it

### PayloadCMS Inside Next.js

PayloadCMS 3 runs as a Next.js plugin via `withPayload()` in `next.config.ts`. There's no separate CMS server, no separate deployment, no API layer to maintain. The CMS admin panel lives at `/admin`, the REST API at `/api`, and the public site at `/[locale]` — all in one Next.js application.

Data fetching in Server Components uses the PayloadCMS Local API directly:

```typescript
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
const products = await payload.find({
  collection: 'products',
  where: { status: { equals: 'published' } },
})
```

No HTTP requests. No serialization overhead. Type-safe results.

### Tailwind v4 CSS-First

Tailwind v4 moved configuration from JavaScript to CSS. The entire theme is defined in `src/styles/globals.css` using `@theme` blocks:

```css
@theme {
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --radius-lg: 0.5rem;
  --animate-accordion-down: accordion-down 200ms ease-out;
}
```

No `tailwind.config.js`. No PostCSS plugins for class sorting (Prettier handles that). Smaller build output.

### Semantic Color Tokens

The project uses CSS variable-based color tokens from shadcn/ui. Components use semantic names like `bg-background`, `text-foreground`, `border-border` — never raw colors like `bg-white` or `text-gray-900`. This makes dark mode work automatically and keeps the visual language consistent.

### React Compiler

The React Compiler is enabled via `reactCompiler: true` in `next.config.ts`. It automatically memoizes components, hooks, and expressions at build time. This eliminates the need for `useMemo`, `useCallback`, and `React.memo` — all three are banned by ESLint and will fail the linter if used. The codebase uses plain JavaScript patterns and trusts the compiler to optimize them.

### Error Monitoring (Sentry)

[Sentry](https://sentry.io/) is integrated across all three runtimes (server, edge, client) but is **opt-in** — it only activates when `NEXT_PUBLIC_SENTRY_DSN` is set. The integration uses Next.js instrumentation files (`instrumentation.ts` for server/edge, `instrumentation-client.ts` for the browser) and a global error boundary (`global-error.tsx`) to capture unhandled React errors. Source maps are uploaded automatically during production builds when `SENTRY_AUTH_TOKEN` is present. Session Replay is enabled in the client config for debugging production issues.

### Draft Mode & Live Preview

Content editors can preview unpublished changes using Next.js Draft Mode. The `/preview` route validates a secret, authenticates via PayloadCMS, enables draft mode, and redirects to the content URL. The `/exit-preview` route disables draft mode. A `RefreshRouteOnSave` component listens for PayloadCMS admin save events and automatically refreshes the page, giving editors a live preview experience without manually reloading.

### Structured Data (JSON-LD)

Type-safe JSON-LD structured data is generated using helper functions in `src/lib/structured-data.ts` and rendered via a `JsonLd` component. The helpers use [`schema-dts`](https://github.com/google/schema-dts) TypeScript types to ensure schema validity. Available schemas: `Organization`, `WebSite` (with `SearchAction`), `BreadcrumbList`, `Article`, and `FAQPage`. Organization and website schemas are rendered site-wide from the root layout; page-specific schemas are added per-route.

### Analytics

[Vercel Analytics](https://vercel.com/analytics) and [Vercel Speed Insights](https://vercel.com/docs/speed-insights) are installed in the frontend locale layout. Analytics tracks page views, custom events, and Web Vitals. Speed Insights provides Real User Monitoring with Core Web Vitals breakdown. Both are zero-config on Vercel and no-ops in local development.

### i18n from Day One

The routing structure uses `[locale]` as the first path segment (`/en/products`, `/en/about`). Even though the site is English-only right now, adding French, German, or any other language is a config change + translation file, not a restructuring effort.

## Performance Targets

The project is architected for perfect Lighthouse scores:

| Metric         | Target | Strategy                                                           |
| -------------- | ------ | ------------------------------------------------------------------ |
| Performance    | 100    | Server Components, image optimization, font preloading, Turbopack  |
| Accessibility  | 100    | jsx-a11y ESLint plugin, semantic HTML, ARIA attributes, skip links |
| Best Practices | 100    | Security headers, HTTPS, no deprecated APIs                        |
| SEO            | 100    | Structured metadata, canonical URLs, OpenGraph, robots.txt         |

Key implementation details:

- All images use `next/image` with explicit dimensions and `sizes` attributes
- Fonts loaded via `next/font` with `display: swap` and fallback adjustment
- Animations respect `prefers-reduced-motion`
- Components > 50KB are dynamically imported
- No barrel file exports (tree-shaking friendly)
- Suspense streaming with `loading.tsx` skeletons prevents layout shifts during navigation
- Content Security Policy headers configured in `next.config.ts`
- Lighthouse CI runs on every PR to `main` (3 runs, asserts ≥95% on all four categories)

## Deployment

The project is designed for Vercel:

- **Database**: Vercel Postgres (PostgreSQL 16)
- **Media storage**: Vercel Blob
- **Build**: Turbopack
- **CDN**: Vercel Edge Network with automatic static optimization
- **Analytics**: Vercel Analytics + Speed Insights (auto-enabled on Vercel)
- **Error monitoring**: Sentry source maps uploaded automatically during build (when `SENTRY_AUTH_TOKEN` is set)

To deploy, connect the repository to Vercel and set the environment variables listed in "Getting Started". The `pnpm build` command handles everything else. Sentry and analytics activate automatically on Vercel when their respective env vars are configured.

## Spec Documents

Detailed architecture decisions and requirements are documented in `docs/specs/`:

| Document              | Description                                    |
| --------------------- | ---------------------------------------------- |
| `PRD.md`              | Product requirements and content architecture  |
| `TECH_SPEC.md`        | Architecture diagrams and technical decisions  |
| `PERFORMANCE_SPEC.md` | Lighthouse 100/100 strategy and implementation |
| `CODING_STANDARDS.md` | Code style, naming, and convention rules       |
| `FOUNDATION_SETUP.md` | Step-by-step foundation setup guide            |

## AI Development

This project includes `AGENTS.md` and `CLAUDE.md` files that provide context for AI-assisted development. These files document architecture rules, coding conventions, and project-specific constraints that AI tools should follow when making changes.

## License

Private. All rights reserved.
