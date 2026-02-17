# Scorechain - Foundation Setup Guide

> **Version**: 1.0.0
> **Date**: February 17, 2026
> **Prerequisites**: Node.js >= 20.x, pnpm >= 10.x

---

## Phase 1: Project Scaffolding

### 1.1 Initialize with PayloadCMS

```bash
cd scorechain-payloadcms
npx create-payload-app@latest . \
  --db vercel-postgres \
  --template blank \
  --no-git
```

Or manual initialization:

```bash
pnpm init
pnpm add next@16 react@19 react-dom@19 payload@3 @payloadcms/next @payloadcms/db-vercel-postgres @payloadcms/richtext-lexical @payloadcms/plugin-seo @payloadcms/storage-vercel-blob sharp graphql
```

### 1.2 Core Dependencies

```bash
# Styling
pnpm add tailwindcss@4 @tailwindcss/postcss

# shadcn/ui prerequisites
pnpm add class-variance-authority clsx tailwind-merge lucide-react

# Animation
pnpm add motion

# Video
pnpm add remotion @remotion/player @remotion/cli

# i18n
pnpm add next-intl

# Theme
pnpm add next-themes

# Forms
pnpm add react-hook-form zod @hookform/resolvers

# SEO
pnpm add schema-dts
```

### 1.3 Dev Dependencies

```bash
# TypeScript
pnpm add -D typescript @types/react @types/react-dom @types/node

# ESLint
pnpm add -D eslint @eslint/js typescript-eslint eslint-plugin-react eslint-plugin-react-hooks eslint-plugin-jsx-a11y eslint-plugin-import-x eslint-plugin-tailwindcss @next/eslint-plugin-next

# Prettier
pnpm add -D prettier prettier-plugin-tailwindcss

# Git Hooks
pnpm add -D husky lint-staged @commitlint/cli @commitlint/config-conventional

# Testing
pnpm add -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @playwright/test

# Build tools
pnpm add -D @next/bundle-analyzer cross-env
```

---

## Phase 2: Configuration Files

### 2.1 TypeScript (tsconfig.json)

See `docs/specs/TECH_SPEC.md` Section 4 for full configuration.

### 2.2 Next.js (next.config.ts)

See `docs/specs/TECH_SPEC.md` Section 2 for full configuration.

### 2.3 PayloadCMS (payload.config.ts)

See `docs/specs/TECH_SPEC.md` Section 3 for full configuration.

### 2.4 Tailwind CSS (postcss.config.mjs)

```javascript
// postcss.config.mjs
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

Theme configuration goes in `src/styles/globals.css` using Tailwind v4 `@theme` directive.

### 2.5 ESLint (eslint.config.mjs)

See `docs/specs/CODING_STANDARDS.md` Section 6 for full configuration.

### 2.6 Prettier (.prettierrc.mjs)

```javascript
// .prettierrc.mjs
export default {
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
  bracketSpacing: true,
  arrowParens: 'always',
  endOfLine: 'lf',
  plugins: ['prettier-plugin-tailwindcss'],
}
```

### 2.7 Prettier Ignore (.prettierignore)

```
.next/
node_modules/
dist/
pnpm-lock.yaml
*.generated.*
payload-types.ts
```

### 2.8 EditorConfig (.editorconfig)

```ini
root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false
```

### 2.9 Git Hooks

```bash
# Initialize Husky
pnpm exec husky init

# Pre-commit hook (.husky/pre-commit)
pnpm exec lint-staged

# Commit message hook (.husky/commit-msg)
pnpm exec commitlint --edit $1
```

### 2.10 lint-staged (lint-staged.config.mjs)

```javascript
export default {
  '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
  '*.{css,json,md,mdx}': ['prettier --write'],
}
```

### 2.11 commitlint (commitlint.config.mjs)

```javascript
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'chore',
        'docs',
        'style',
        'refactor',
        'test',
        'perf',
        'ci',
        'build',
        'revert',
      ],
    ],
    'subject-case': [2, 'never', ['upper-case', 'pascal-case', 'start-case']],
    'header-max-length': [2, 'always', 100],
  },
}
```

---

## Phase 3: shadcn/ui Installation

### 3.1 Initialize shadcn

```bash
pnpm dlx shadcn@latest init
```

Configuration choices:

- Style: New York
- Base color: Neutral
- CSS variables: Yes
- Tailwind CSS: `src/styles/globals.css`
- Components: `@/components/ui`
- Utilities: `@/lib/utils`
- React Server Components: Yes

### 3.2 Install ALL Components

```bash
pnpm dlx shadcn@latest add --all
```

This installs all shadcn/ui components into `src/components/ui/`.

---

## Phase 4: i18n Setup

### 4.1 next-intl Configuration

Create the files as specified in `docs/specs/TECH_SPEC.md` Section 6:

- `src/i18n/config.ts` — Locale configuration
- `src/i18n/request.ts` — Server request configuration
- `src/i18n/messages/en.json` — English translations
- `src/middleware.ts` — i18n middleware

---

## Phase 5: Theme Setup

### 5.1 next-themes Provider

```typescript
// src/components/providers/ThemeProvider.tsx
'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ReactNode } from 'react'

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
```

---

## Phase 6: Motion Setup

### 6.1 LazyMotion Provider

```typescript
// src/components/providers/MotionProvider.tsx
'use client'

import { LazyMotion, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'

export function MotionProvider({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>
}
```

---

## Phase 7: Test Infrastructure

### 7.1 Vitest Configuration

```typescript
// vitest.config.ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/types/**', 'src/components/ui/**'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

### 7.2 Test Setup

```typescript
// tests/setup.ts
import '@testing-library/jest-dom/vitest'
```

### 7.3 Playwright Configuration

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 12'] } },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3100',
    reuseExistingServer: !process.env.CI,
  },
})
```

---

## Phase 8: GitHub Actions CI

### .github/workflows/ci.yml

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm type-check
      - run: pnpm lint
      - run: pnpm format:check

  build:
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
        env:
          DATABASE_URI: ${{ secrets.DATABASE_URI }}
          PAYLOAD_SECRET: ${{ secrets.PAYLOAD_SECRET }}

  test:
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test
```

---

## Phase 9: Package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "type-check": "tsc --noEmit",
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "generate:types": "payload generate:types",
    "analyze": "cross-env ANALYZE=true next build",
    "prepare": "husky"
  }
}
```

---

## Phase 10: Environment Setup

### .env.example

```bash
# Database (Vercel Postgres)
DATABASE_URI=
POSTGRES_URL=

# PayloadCMS
PAYLOAD_SECRET=

# Vercel Blob Storage
BLOB_READ_WRITE_TOKEN=

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3100
```

### .gitignore additions

```
# PayloadCMS
src/types/payload-types.ts

# Environment
.env
.env.local
.env.production.local

# Vercel
.vercel

# Testing
coverage/
playwright-report/
test-results/

# Bundle analysis
.next/analyze/
```

---

## Verification Checklist

After completing all phases:

- [ ] `pnpm install` resolves without errors
- [ ] `pnpm dev` starts dev server on port 3000
- [ ] PayloadCMS admin accessible at `/admin`
- [ ] `pnpm build` completes without errors
- [ ] `pnpm lint` passes with zero warnings
- [ ] `pnpm type-check` passes with zero errors
- [ ] `pnpm format:check` passes
- [ ] `pnpm test` runs (even if no tests yet)
- [ ] Dark/light theme toggle works
- [ ] i18n routing works
- [ ] Pre-commit hooks fire on git commit
- [ ] commitlint rejects bad commit messages
- [ ] All shadcn/ui components installed in `src/components/ui/`
- [ ] GitHub Actions CI pipeline passes
