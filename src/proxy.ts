import createMiddleware from 'next-intl/middleware'

import { defaultLocale, locales } from '@/i18n/config'

import type { NextRequest } from 'next/server'

const handleI18nRouting = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
})

export function proxy(request: NextRequest) {
  return handleI18nRouting(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|admin|.*\\..*).*)'],
}
