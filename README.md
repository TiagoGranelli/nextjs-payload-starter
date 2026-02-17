# Next.js + PayloadCMS Starter Kit

A production-ready starter kit for content-driven websites, built with **Next.js 16**, **PayloadCMS 3**, **React 19**, and **Tailwind CSS v4**. Designed for marketing sites, corporate websites, and content-heavy platforms — architected for perfect Lighthouse scores and exceptional developer experience.

## Why This Starter Kit

Most starter templates give you a skeleton. This one gives you a **production foundation** — the kind of setup that takes a senior team weeks to configure properly:

- **Zero-JS by default** — React Server Components mean pages ship no JavaScript unless they need interactivity
- **CMS built-in** — PayloadCMS runs inside Next.js (not a separate service). One deployment, one codebase, type-safe data access
- **Strict from day one** — TypeScript strict mode, ESLint with architecture enforcement, Prettier, pre-commit hooks, conventional commits
- **Performance-obsessed** — Image optimization, font loading, code splitting, Suspense streaming, security headers — all configured
- **i18n-ready** — Locale routing works out of the box. Adding a language is a config change, not a restructure
- **Dark mode** — System detection + manual toggle, no flash of unstyled content
- **56 UI components** — Every shadcn/ui component installed, ready to use
- **Animation system** — Framer Motion with LazyMotion, reduced motion support, GPU-accelerated transitions
- **Video support** — Remotion integration for programmatic video in React
- **AI-assisted development** — `AGENTS.md` provides comprehensive context for AI coding tools (Cursor, Copilot, Claude Code)

## Tech Stack

| Layer            | Technology                        | Version |
| ---------------- | --------------------------------- | ------- |
| Framework        | Next.js (App Router)              | 16.1.x  |
| UI Library       | React (Server Components)         | 19.x    |
| Type System      | TypeScript (strict)               | 5.9.x   |
| CMS              | PayloadCMS                        | 3.76.x  |
| Database         | PostgreSQL (Vercel Postgres)      | 16.x    |
| Styling          | Tailwind CSS (v4, CSS-first)      | 4.1.x   |
| Components       | shadcn/ui (ALL installed)         | latest  |
| Animations       | motion (Framer Motion)            | 12.x    |
| Video            | Remotion + @remotion/player       | 4.x     |
| i18n             | next-intl                         | 4.x     |
| Theme            | next-themes                       | latest  |
| Forms            | react-hook-form + zod             | latest  |
| URL State        | nuqs                              | 2.x     |
| Compiler         | React Compiler                    | 1.0.x   |
| Package Manager  | pnpm                              | 10.x    |
| Error Monitoring | Sentry (opt-in)                   | latest  |
| Analytics        | Vercel Analytics + Speed Insights | latest  |

## Prerequisites

| Tool    | Version | Notes                                                 |
| ------- | ------- | ----------------------------------------------------- |
| Node.js | >= 20.x | Enforced via `.nvmrc` and `engines` in `package.json` |
| pnpm    | >= 10.x | Enforced — npm and yarn will not work                 |

```bash
# If you use nvm, fnm, or mise — Node version is picked up automatically
nvm use
```

## Quick Start

### 1. Create your project

```bash
# Option A: Use as a template on GitHub (recommended)
# Click "Use this template" on the GitHub repo page

# Option B: Clone directly
git clone https://github.com/your-username/nextjs-payload-starter.git my-project
cd my-project
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in your values:

| Variable                 | Description                                     | Required |
| ------------------------ | ----------------------------------------------- | -------- |
| `DATABASE_URI`           | PostgreSQL connection string                    | Yes      |
| `POSTGRES_URL`           | Vercel Postgres URL                             | Yes      |
| `PAYLOAD_SECRET`         | JWT encryption secret (32+ chars)               | Yes      |
| `BLOB_READ_WRITE_TOKEN`  | Vercel Blob storage token                       | Yes      |
| `NEXT_PUBLIC_SITE_URL`   | Your site URL (`http://localhost:3100` for dev) | Yes      |
| `PREVIEW_SECRET`         | Draft mode preview secret (16+ chars)           | No       |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN (enables error monitoring)           | No       |
| `SENTRY_AUTH_TOKEN`      | Sentry auth token (source map uploads)          | No       |

All variables are validated at build time via `@t3-oss/env-nextjs` with Zod schemas. Missing required variables fail the build with a clear message.

### 3. Start developing

```bash
pnpm dev
```

- **Your site**: [http://localhost:3100](http://localhost:3100)
- **CMS admin**: [http://localhost:3100/admin](http://localhost:3100/admin)

## Customization

### Branding

All site branding is configured in a single file:

```typescript
// src/lib/site-config.ts
export const siteConfig = {
  name: 'Acme Corp', // Your company name
  description: 'Your site description', // Used in metadata, structured data
  url: env.NEXT_PUBLIC_SITE_URL, // From environment
  logo: '/logo.png', // Public directory
  ogImage: '/og-default.jpg', // Default social sharing image
  social: {
    linkedin: 'https://linkedin.com/company/your-company',
    x: 'https://x.com/yourcompany',
  },
} as const
```

This config is imported throughout the codebase — metadata, structured data, PayloadCMS admin, and i18n strings all reference it. Change it once, it updates everywhere.

### Theme & Colors

The theme is defined in CSS (Tailwind v4, no JavaScript config):

```css
/* src/styles/globals.css */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    /* ... */
  }
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    /* ... */
  }
}
```

Components use semantic tokens (`bg-background`, `text-foreground`, `border-border`) — never raw colors. This makes dark mode automatic and keeps the design system consistent.

### Content (PayloadCMS)

Collections are defined in `src/collections/`. The starter includes `Users`, `Media`, and `Pages` — add your own:

```typescript
// src/collections/Products.ts
import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: { useAsTitle: 'title', group: 'Content' },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'content', type: 'richText', required: true },
    { name: 'status', type: 'select', options: ['draft', 'published'] },
  ],
  versions: { drafts: { autosave: { interval: 300 } } },
}
```

Register collections in `payload.config.ts` and run `pnpm generate:types` for type-safe data access.

### Internationalization

1. Add a locale to `src/i18n/config.ts`
2. Create a translation file: `src/i18n/messages/fr.json`
3. Enable the locale in `payload.config.ts` for CMS content

Routing is automatic — `/en/products`, `/fr/products`, etc.

## Project Structure

```
src/
+-- app/
|   +-- (frontend)/[locale]/     # Public website routes
|   +-- (payload)/               # PayloadCMS admin + API
|   +-- layout.tsx               # Root layout
+-- collections/                 # PayloadCMS collection configs
+-- globals/                     # PayloadCMS global configs
+-- components/
|   +-- ui/                      # shadcn/ui (managed by CLI)
|   +-- layout/                  # Header, Footer, Container
|   +-- blocks/                  # CMS content block renderers
|   +-- forms/                   # Form components
|   +-- motion/                  # Animation wrappers
|   +-- remotion/                # Video components
+-- hooks/                       # Custom React hooks
+-- lib/
|   +-- site-config.ts           # Centralized branding config
|   +-- env.ts                   # Type-safe env validation
|   +-- structured-data.ts       # JSON-LD helpers
|   +-- metadata.ts              # SEO metadata defaults
|   +-- utils.ts                 # cn() utility
+-- styles/globals.css           # Tailwind v4 theme
+-- i18n/                        # Internationalization
+-- access/                      # PayloadCMS access control
+-- payload/                     # PayloadCMS hooks, fields, blocks
+-- types/                       # Shared TypeScript types
```

## Available Commands

| Command               | Description                     |
| --------------------- | ------------------------------- |
| `pnpm dev`            | Start dev server with Turbopack |
| `pnpm build`          | Production build                |
| `pnpm start`          | Start production server         |
| `pnpm lint`           | Run ESLint                      |
| `pnpm lint:fix`       | Auto-fix lint issues            |
| `pnpm format`         | Format with Prettier            |
| `pnpm format:check`   | Check formatting                |
| `pnpm type-check`     | TypeScript type checking        |
| `pnpm test`           | Run unit tests (Vitest)         |
| `pnpm test:e2e`       | Run E2E tests (Playwright)      |
| `pnpm knip`           | Dead code detection             |
| `pnpm generate:types` | Regenerate PayloadCMS types     |
| `pnpm analyze`        | Bundle analysis                 |

## Architecture Highlights

### Server Components First

Every component is a Server Component by default. `'use client'` is pushed to the smallest leaf that needs interactivity. Data fetching uses PayloadCMS Local API — direct database access with zero network overhead:

```typescript
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
const products = await payload.find({
  collection: 'products',
  where: { status: { equals: 'published' } },
})
```

### React Compiler

The React Compiler is enabled. Manual memoization (`useMemo`, `useCallback`, `React.memo`) is banned — ESLint enforces this. Write plain code and the compiler optimizes it.

### React 19 Patterns

- `use()` replaces `useContext()` (can be called conditionally)
- `ref` is a regular prop (no `forwardRef`)
- `useActionState` + `useFormStatus` for form handling
- `useOptimistic` for instant UI feedback

### Type-Safe Everything

- Environment variables validated at build time (Zod schemas)
- PayloadCMS generates TypeScript types from collection configs
- JSON-LD structured data uses `schema-dts` types
- ESLint enforces naming conventions, import order, and architecture rules

### Performance

- Images: `next/image` with AVIF/WebP, blur placeholders, explicit dimensions
- Fonts: `next/font` with swap display, fallback adjustment
- Animations: GPU-accelerated, respects `prefers-reduced-motion`
- Bundle: Dynamic imports for components > 50KB, no barrel imports
- Caching: ISR with configurable revalidation, on-demand via webhooks
- Streaming: Suspense boundaries with skeleton loading states

## Code Quality

The starter enforces strict code quality through automation — not documentation:

- **ESLint** enforces file size limits (< 400 lines), bans deprecated React patterns, prevents barrel imports, and requires naming conventions
- **Pre-commit hooks** run ESLint, Prettier, and TypeScript type checking on staged files
- **Pre-push hooks** run tests and dead code detection (knip)
- **Conventional commits** enforced by commitlint
- **CI pipeline** runs lint, type-check, test, build, and Lighthouse on every PR

See `AGENTS.md` for the complete coding standards and architecture rules.

## Deployment

Optimized for Vercel:

1. Connect your repository to Vercel
2. Set environment variables in the Vercel dashboard
3. Deploy — `pnpm build` handles everything

**Infrastructure:**

- Database: Vercel Postgres (or any PostgreSQL)
- Media: Vercel Blob (or any S3-compatible storage)
- CDN: Vercel Edge Network
- Analytics: Vercel Analytics + Speed Insights (auto-enabled)
- Errors: Sentry (opt-in via `NEXT_PUBLIC_SENTRY_DSN`)

## Documentation

| File              | Description                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`       | Complete AI development guide — architecture rules, coding standards, React 19 patterns, PayloadCMS conventions |
| `ARCHITECTURE.md` | Technical architecture deep-dive — system design, component hierarchy, caching strategy, database schema        |
| `CLAUDE.md`       | Quick-reference for Claude Code / AI assistants                                                                 |

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes following the conventions in `AGENTS.md`
4. Commit with conventional commits: `git commit -m "feat: add your feature"`
5. Push and open a pull request

Pre-commit hooks will automatically lint, format, and type-check your code.

## License

MIT License — see [LICENSE](LICENSE) for details.
