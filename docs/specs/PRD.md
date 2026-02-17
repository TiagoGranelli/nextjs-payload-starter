# Scorechain Website Rebuild - Product Requirements Document (PRD)

> **Version**: 1.0.0
> **Date**: February 17, 2026
> **Status**: Foundation Phase
> **Author**: Architecture Team

---

## 1. Executive Summary

Rebuild the Scorechain corporate website (www.scorechain.com) from a Webflow-based platform to a modern, high-performance stack built on **Next.js 16**, **React 19**, **PayloadCMS 3**, and **Tailwind CSS v4**. The goal is to demonstrate exceptional engineering quality, achieve perfect Lighthouse scores (100/100 across all metrics), and create a maintainable, scalable foundation that showcases professional-grade web development.

### Project Goals

1. **Performance Excellence**: 100/100 Lighthouse on all metrics (Performance, Accessibility, Best Practices, SEO)
2. **Developer Experience**: Strict TypeScript, ESLint, automated formatting, pre-commit hooks, comprehensive testing infrastructure
3. **Content Management**: PayloadCMS 3 admin panel for all content with type-safe API layer
4. **Scalability**: i18n-ready architecture (English first, easy to add languages)
5. **Visual Polish**: Framer Motion animations, dark/light theme, responsive design
6. **Deployment**: Vercel-optimized with edge functions, ISR, and CDN caching

---

## 2. Tech Stack Specification

### Core Framework

| Technology | Version | Purpose                                    |
| ---------- | ------- | ------------------------------------------ |
| Next.js    | 16.1.6  | React meta-framework with App Router       |
| React      | 19.2.4  | UI library with Server Components, Actions |
| TypeScript | 5.9.3   | Type safety across the entire codebase     |
| Node.js    | >=20.x  | Runtime (LTS)                              |

### CMS & Backend

| Technology                      | Version | Purpose                              |
| ------------------------------- | ------- | ------------------------------------ |
| PayloadCMS                      | 3.76.x  | Headless CMS running inside Next.js  |
| PostgreSQL                      | 16.x    | Primary database via Vercel Postgres |
| @payloadcms/db-vercel-postgres  | latest  | Database adapter for Vercel          |
| @payloadcms/storage-vercel-blob | latest  | Media storage on Vercel Blob         |
| @payloadcms/richtext-lexical    | latest  | Rich text editor (Lexical-based)     |

### Styling & UI

| Technology               | Version | Purpose                                      |
| ------------------------ | ------- | -------------------------------------------- |
| Tailwind CSS             | 4.1.x   | Utility-first CSS (v4 CSS-first config)      |
| shadcn/ui                | latest  | Component library (ALL components installed) |
| Radix UI                 | latest  | Accessible UI primitives (via shadcn)        |
| next-themes              | latest  | Light/dark theme management                  |
| class-variance-authority | latest  | Component variant management                 |
| tailwind-merge           | latest  | Tailwind class conflict resolution           |
| clsx                     | latest  | Conditional class composition                |

### Animation & Video

| Technology             | Version | Purpose                            |
| ---------------------- | ------- | ---------------------------------- |
| motion (Framer Motion) | 12.x    | UI animations and transitions      |
| Remotion               | 4.0.x   | Programmatic video in React        |
| @remotion/player       | 4.0.x   | Embed Remotion videos in web pages |

### Internationalization

| Technology | Version | Purpose                |
| ---------- | ------- | ---------------------- |
| next-intl  | 4.8.x   | App Router-native i18n |

### Forms & Validation

| Technology          | Version | Purpose                                 |
| ------------------- | ------- | --------------------------------------- |
| react-hook-form     | latest  | Performant forms                        |
| zod                 | latest  | Schema validation (shared with Payload) |
| @hookform/resolvers | latest  | Zod integration for RHF                 |

### Developer Tooling

| Technology                      | Version | Purpose                         |
| ------------------------------- | ------- | ------------------------------- |
| ESLint                          | 10.x    | Linting (flat config)           |
| @typescript-eslint/\*           | latest  | TypeScript ESLint integration   |
| eslint-plugin-react             | latest  | React-specific rules            |
| eslint-plugin-jsx-a11y          | latest  | Accessibility linting           |
| eslint-plugin-import-x          | latest  | Import order/validation         |
| eslint-plugin-tailwindcss       | latest  | Tailwind class linting          |
| Prettier                        | 3.8.x   | Code formatting                 |
| prettier-plugin-tailwindcss     | latest  | Tailwind class sorting          |
| Husky                           | 9.x     | Git hooks                       |
| lint-staged                     | latest  | Pre-commit file filtering       |
| @commitlint/cli                 | latest  | Conventional commit enforcement |
| @commitlint/config-conventional | latest  | Commit message rules            |

### Testing (Infrastructure Only)

| Technology                | Version | Purpose                     |
| ------------------------- | ------- | --------------------------- |
| Vitest                    | latest  | Unit/integration testing    |
| @testing-library/react    | latest  | Component testing utilities |
| @testing-library/jest-dom | latest  | DOM assertion matchers      |
| Playwright                | latest  | E2E testing framework       |
| @vitejs/plugin-react      | latest  | React support for Vitest    |

### Build & Deploy

| Technology            | Version | Purpose              |
| --------------------- | ------- | -------------------- |
| pnpm                  | 10.x    | Package manager      |
| Vercel                | -       | Hosting platform     |
| GitHub Actions        | -       | CI/CD pipeline       |
| @next/bundle-analyzer | latest  | Bundle size analysis |

---

## 3. Content Architecture

### 3.1 Content Types (PayloadCMS Collections)

Based on analysis of the existing Scorechain website (542 pages, 440+ glossary entries):

#### Core Collections

| Collection           | Items | Description                                                 |
| -------------------- | ----- | ----------------------------------------------------------- |
| `pages`              | ~15   | Static pages (Home, About, Contact, Legal, etc.)            |
| `products`           | 6     | Product detail pages with features, benefits, CTAs          |
| `services`           | 3     | Professional service offerings                              |
| `customers`          | 4     | Customer segment pages (Financial, Crypto, Law, Regulators) |
| `blog-posts`         | 50+   | Blog articles with rich content                             |
| `blog-categories`    | 8     | Blog taxonomy (Case Study, Events, News, etc.)              |
| `glossary-entries`   | 440+  | Crypto/AML glossary with cross-references                   |
| `partners`           | 20+   | Partner profiles with logos, links, categories              |
| `partner-categories` | 11    | Partner taxonomy (AML, Custody, KYC, etc.)                  |
| `case-studies`       | 10+   | Customer success stories with metrics                       |
| `jobs`               | 5+    | Career listings with requirements                           |
| `demo-pages`         | 11    | Regional demo variants with forms                           |
| `alternatives`       | 9     | Competitor comparison pages                                 |
| `integrations`       | 20+   | Integration/marketplace listings                            |
| `team-members`       | 20+   | Team profiles for About page                                |
| `testimonials`       | 15+   | Customer quotes and social proof                            |
| `media`              | 800+  | Images, videos, documents                                   |
| `users`              | -     | Admin users with roles                                      |

#### Global Collections (Singletons)

| Global             | Description                                |
| ------------------ | ------------------------------------------ |
| `header`           | Navigation menu structure, logo, CTAs      |
| `footer`           | Footer links, social media, legal links    |
| `site-settings`    | SEO defaults, analytics IDs, feature flags |
| `notification-bar` | Top-of-page notification/announcement      |

### 3.2 URL Structure

```
/                                          # Homepage
/products/[slug]                           # Product pages (6)
/services/[slug]                           # Service pages (3)
/customers/[slug]                          # Customer segment pages (4)
/blog                                      # Blog listing
/blog/[slug]                               # Blog post
/blog/category/[slug]                      # Blog category listing
/glossary                                  # Glossary hub
/glossary/[slug]                           # Glossary entry
/partners                                  # Partners overview
/partners/[slug]                           # Partner profile
/partners/category/[slug]                  # Partner category
/case-studies                              # Case studies listing
/case-studies/[slug]                       # Case study detail
/alternatives/[slug]                       # Competitor comparison
/integrations                              # Marketplace
/jobs                                      # Careers listing
/jobs/[slug]                               # Job detail
/resources/[slug]                          # Resource pages
/demo                                      # Demo booking
/about                                     # About us
/contact                                   # Contact
/privacy-policy                            # Legal pages
/terms-of-service
/cookie-policy
```

---

## 4. Functional Requirements

### 4.1 Navigation

- **Desktop**: Sticky header with mega-menu dropdowns for Products, Services, Customers, Partners
- **Mobile**: Hamburger menu with collapsible sections
- **Notification Bar**: Dismissable announcement bar above header
- **Breadcrumbs**: On all inner pages for SEO and navigation
- **Footer**: Multi-column layout with all section links

### 4.2 Theme System

- **Light/Dark Mode**: System preference detection + manual toggle
- **Persistence**: Theme preference saved in localStorage/cookie
- **No Flash**: Server-side theme detection to prevent FOUC
- **Tailwind v4**: CSS custom properties for all theme tokens
- **Transition**: Smooth color transition on theme change

### 4.3 Internationalization

- **Default**: English (en)
- **Architecture**: `[locale]` segment in App Router
- **Content**: PayloadCMS localization for all collections
- **URL**: `/en/products/...` (with English as default, no redirect needed)
- **SEO**: `hreflang` tags, locale-specific `<html lang>`
- **Extensible**: Adding a new locale = adding translation files + enabling in Payload

### 4.4 Forms

- **Demo Booking**: Multi-field form with UTM parameter capture
- **Contact**: Standard contact form with validation
- **Newsletter**: Email subscription
- **Partner Application**: Extended form for partnership inquiries
- **Server Actions**: All form submissions via React Server Actions
- **Validation**: Client + server-side with Zod schemas

### 4.5 SEO

- **Meta Tags**: Dynamic title, description, OG/Twitter cards per page
- **Structured Data**: JSON-LD for Organization, Product, FAQ, BreadcrumbList, Article
- **Sitemap**: Auto-generated XML sitemap from PayloadCMS data
- **Robots.txt**: Proper crawl directives
- **Canonical URLs**: On all pages
- **Image Alt Text**: Required on all images via Payload field validation
- **Internal Linking**: Cross-references in glossary, related posts

### 4.6 Performance

- **Target**: 100/100 Lighthouse on ALL metrics
- **Images**: next/image with AVIF/WebP, responsive srcset, lazy loading
- **Fonts**: next/font with `font-display: swap`, subset loading
- **Scripts**: Deferred third-party loading via `next/script`
- **CSS**: Tailwind v4 (automatic tree-shaking), no unused CSS
- **Caching**: ISR with revalidation, stale-while-revalidate headers
- **Bundle**: Code splitting, dynamic imports for heavy components
- **Core Web Vitals**: LCP < 2.5s, INP < 200ms, CLS < 0.1

### 4.7 Accessibility

- **WCAG 2.1 AA**: Full compliance
- **Keyboard Navigation**: All interactive elements focusable and operable
- **Screen Readers**: Proper ARIA labels, roles, landmarks
- **Color Contrast**: 4.5:1 minimum for text, 3:1 for large text
- **Reduced Motion**: `prefers-reduced-motion` respected for all animations
- **Focus Indicators**: Visible focus rings on all interactive elements
- **Semantic HTML**: Proper heading hierarchy, landmarks, lists

---

## 5. Non-Functional Requirements

### 5.1 Code Quality

- **TypeScript Strict Mode**: `strict: true` with all strict flags enabled
- **No Type Suppressions**: Zero `as any`, `@ts-ignore`, `@ts-expect-error`
- **ESLint**: Flat config with React, TypeScript, a11y, import, Tailwind plugins
- **Prettier**: Consistent formatting with Tailwind class sorting
- **Pre-commit**: Husky + lint-staged runs lint + format on staged files
- **Commit Messages**: Conventional commits enforced by commitlint

### 5.2 Testing Strategy

- **Unit Tests**: Vitest + React Testing Library (infrastructure in foundation)
- **Integration Tests**: API endpoint testing with Vitest
- **E2E Tests**: Playwright for critical user flows
- **Coverage**: Target 80%+ for utility functions, hooks, and critical paths
- **CI**: All tests run on PR + push to main

### 5.3 Security

- **CSP Headers**: Content Security Policy configured
- **HTTPS Only**: Strict transport security
- **Input Sanitization**: Zod validation on all inputs
- **Auth**: PayloadCMS built-in authentication for admin
- **Environment Variables**: No secrets in code, `.env.local` for development
- **Dependency Auditing**: `pnpm audit` in CI pipeline

### 5.4 Deployment

- **Platform**: Vercel (optimized for Next.js)
- **Database**: Vercel Postgres (or Neon/Supabase PostgreSQL)
- **Storage**: Vercel Blob for media uploads
- **Preview Deployments**: On every PR
- **Production**: Auto-deploy on merge to `main`
- **Environment**: Separate staging + production environments

---

## 6. Project Structure Overview

```
scorechain-payloadcms/
+-- .github/                    # GitHub Actions workflows
+-- .husky/                     # Git hooks
+-- .vscode/                    # VS Code settings
+-- docs/
|   +-- specs/                  # This document and other specs
+-- public/
|   +-- fonts/                  # Local font files (if needed)
|   +-- images/                 # Static images
|   +-- robots.txt
+-- src/
|   +-- app/
|   |   +-- (frontend)/         # Public-facing routes
|   |   |   +-- [locale]/       # i18n locale segment
|   |   |   |   +-- (marketing)/    # Marketing layout group
|   |   |   |   +-- (legal)/        # Legal pages group
|   |   |   |   +-- blog/           # Blog routes
|   |   |   |   +-- products/       # Product routes
|   |   |   |   +-- layout.tsx      # Frontend layout
|   |   |   |   +-- page.tsx        # Homepage
|   |   +-- (payload)/          # PayloadCMS admin routes
|   |   |   +-- admin/          # Admin panel
|   |   |   +-- api/            # REST API routes
|   |   +-- layout.tsx          # Root layout
|   +-- collections/            # PayloadCMS collection configs
|   +-- globals/                # PayloadCMS global configs
|   +-- components/
|   |   +-- ui/                 # shadcn/ui components
|   |   +-- layout/             # Layout components (Header, Footer, etc.)
|   |   +-- blocks/             # Content block components
|   |   +-- forms/              # Form components
|   |   +-- motion/             # Animation wrapper components
|   |   +-- remotion/           # Remotion video components
|   +-- hooks/                  # Custom React hooks
|   +-- lib/                    # Utility functions
|   |   +-- utils.ts            # cn() and other utilities
|   |   +-- fonts.ts            # Font configuration
|   |   +-- metadata.ts         # SEO metadata helpers
|   +-- styles/
|   |   +-- globals.css         # Tailwind v4 imports + custom properties
|   +-- i18n/
|   |   +-- messages/           # Translation JSON files
|   |   |   +-- en.json
|   |   +-- config.ts           # i18n configuration
|   |   +-- request.ts          # Server-side i18n
|   +-- access/                 # PayloadCMS access control functions
|   +-- payload/
|   |   +-- hooks/              # Payload hooks (beforeChange, etc.)
|   |   +-- fields/             # Reusable field configurations
|   |   +-- blocks/             # Payload block definitions
|   +-- types/                  # Shared TypeScript types
|   +-- remotion/               # Remotion compositions
|   |   +-- compositions/       # Video compositions
|   |   +-- Root.tsx            # Remotion root
+-- tests/
|   +-- unit/                   # Unit tests
|   +-- integration/            # Integration tests
|   +-- e2e/                    # Playwright E2E tests
+-- .editorconfig
+-- .env.example
+-- .eslintrc.config.mjs        # ESLint flat config
+-- .gitignore
+-- .prettierrc.mjs
+-- commitlint.config.mjs
+-- components.json             # shadcn/ui config
+-- lint-staged.config.mjs
+-- next.config.ts              # Next.js + Payload config
+-- package.json
+-- payload.config.ts           # PayloadCMS config
+-- pnpm-lock.yaml
+-- postcss.config.mjs
+-- remotion.config.ts          # Remotion config
+-- tsconfig.json
+-- vitest.config.ts
+-- playwright.config.ts
+-- AGENTS.md                   # AI development guide
+-- CLAUDE.md                   # Claude Code guide
```

---

## 7. Foundation Phase Scope (This Phase)

### In Scope (Foundation)

- [x] Project scaffolding with PayloadCMS + Next.js 16
- [x] TypeScript strict configuration
- [x] Tailwind v4 + shadcn/ui (all components)
- [x] ESLint flat config with all plugins
- [x] Prettier with Tailwind plugin
- [x] Husky + lint-staged + commitlint
- [x] i18n architecture with next-intl (English only)
- [x] Light/dark theme setup with next-themes
- [x] Framer Motion with LazyMotion setup
- [x] Remotion integration
- [x] Testing infrastructure (Vitest + Playwright)
- [x] GitHub Actions CI pipeline
- [x] AGENTS.md / CLAUDE.md
- [x] Performance optimization configuration
- [x] Basic layout (root layout, metadata)
- [x] Database configuration (Vercel Postgres)
- [x] Media configuration (Vercel Blob)
- [x] SEO utilities (metadata helpers, sitemap config)

### Out of Scope (Future Phases)

- Page implementations (Home, Products, Blog, etc.)
- PayloadCMS collection data seeding
- Content migration from old site
- Custom Tailwind theme (user adds later)
- Blog functionality
- Glossary functionality
- Search functionality
- Analytics integration
- A/B testing
- Email templates
- Production deployment

---

## 8. Success Criteria

| Criteria               | Target                                                |
| ---------------------- | ----------------------------------------------------- |
| `pnpm build`           | Exits with code 0, zero errors                        |
| `pnpm lint`            | Exits with code 0, zero warnings                      |
| `pnpm type-check`      | Exits with code 0, zero errors                        |
| TypeScript strict mode | All strict flags enabled                              |
| shadcn/ui components   | ALL components installed                              |
| Lighthouse (dev)       | 95+ on all metrics (100 is production target)         |
| Bundle size            | < 100KB first load JS                                 |
| Pre-commit hooks       | Lint + format runs on every commit                    |
| Commit messages        | Conventional commits enforced                         |
| i18n                   | English working, architecture supports adding locales |
| Theme                  | Light/dark toggle works, no FOUC                      |
| Tests                  | Infrastructure runs, example test passes              |
| CI                     | GitHub Actions pipeline passes                        |

---

## 9. Dependencies & Risks

### Dependencies

- Vercel account for deployment
- PostgreSQL database (Vercel Postgres or Neon)
- Vercel Blob storage token
- Domain configuration (if custom domain)

### Risks

| Risk                                   | Mitigation                                       |
| -------------------------------------- | ------------------------------------------------ |
| PayloadCMS + Next.js 16 compatibility  | Use latest stable versions, test thoroughly      |
| Tailwind v4 breaking changes           | Pin exact version, follow migration guide        |
| Remotion + Next.js conflicts           | Lazy load Remotion, isolate in client components |
| Bundle size with all shadcn components | Tree-shaking handles unused components           |
| Glossary size (440+ pages)             | ISR with on-demand revalidation                  |
| Database costs at scale                | Vercel Postgres free tier for development        |

---

## 10. Definition of Done (Foundation Phase)

- [ ] All dependencies installed and resolved
- [ ] `pnpm dev` starts without errors
- [ ] `pnpm build` completes without errors
- [ ] `pnpm lint` passes with zero warnings
- [ ] `pnpm type-check` passes with zero errors
- [ ] PayloadCMS admin panel accessible at `/admin`
- [ ] All shadcn/ui components installed
- [ ] Light/dark theme toggles correctly
- [ ] i18n routing works (`/en/...`)
- [ ] Pre-commit hooks fire on commit
- [ ] Conventional commits enforced
- [ ] Vitest runs with example test
- [ ] Playwright configured and ready
- [ ] GitHub Actions CI passes
- [ ] AGENTS.md and CLAUDE.md complete
- [ ] All spec documents complete
