import { createEnv } from '@t3-oss/env-nextjs'
import { vercel } from '@t3-oss/env-nextjs/presets-zod'
import { z } from 'zod'

export const env = createEnv({
  extends: [vercel()],

  server: {
    DATABASE_URI: z.string().min(1, 'DATABASE_URI is required'),
    POSTGRES_URL: z.string().min(1, 'POSTGRES_URL is required'),
    PAYLOAD_SECRET: z
      .string()
      .min(32, 'PAYLOAD_SECRET must be at least 32 characters for secure JWT signing'),
    BLOB_READ_WRITE_TOKEN: z.string().min(1, 'BLOB_READ_WRITE_TOKEN is required'),
    PREVIEW_SECRET: z.string().min(16, 'PREVIEW_SECRET must be at least 16 characters').optional(),
    SENTRY_AUTH_TOKEN: z.string().optional(),
  },

  client: {
    NEXT_PUBLIC_SITE_URL: z.url('NEXT_PUBLIC_SITE_URL must be a valid URL'),
    NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  },

  // Only client vars needed here — server vars auto-resolve from process.env (Next.js >= 13.4.4)
  experimental__runtimeEnv: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  },

  emptyStringAsUndefined: true,

  // Set SKIP_ENV_VALIDATION=1 in CI/Docker where env vars aren't available at build time
  skipValidation: process.env.SKIP_ENV_VALIDATION === '1',
})
