import { env } from '@/lib/env'

/**
 * Site-wide configuration — edit this file to brand your project.
 *
 * This is the single source of truth for your site name, description, logo,
 * and social links. It's imported by metadata helpers, structured data generators,
 * PayloadCMS config, and the root layout.
 *
 * After cloning this starter kit, update these values to match your brand.
 */
export const siteConfig = {
  /** Your company or project name — appears in page titles, OpenGraph, JSON-LD */
  name: 'Acme Corp',

  /** One-line description — used in meta tags and structured data */
  description: 'A modern web experience powered by Next.js and PayloadCMS.',

  /** Public site URL — pulled from environment variable */
  url: env.NEXT_PUBLIC_SITE_URL,

  /** Path to your logo in the /public directory */
  logo: '/logo.png',

  /** Default OpenGraph image path in the /public directory */
  ogImage: '/og-default.jpg',

  /** Social media profile URLs — used in JSON-LD structured data */
  social: {
    linkedin: 'https://linkedin.com/company/your-company',
    x: 'https://x.com/yourcompany',
  },
} as const
