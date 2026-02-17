import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'

import { defaultLocale, locales } from './config'

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(locales, requested) ? requested : defaultLocale
  const messagesModule = (await import(`./messages/${locale}.json`)) as {
    default: Record<string, unknown>
  }

  return {
    locale,
    messages: messagesModule.default,
  }
})
