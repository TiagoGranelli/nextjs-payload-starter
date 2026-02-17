'use client'

import { NextIntlClientProvider } from 'next-intl'
import { NuqsAdapter } from 'nuqs/adapters/next/app'

import { TooltipProvider } from '@/components/ui/tooltip'

import { MotionProvider } from './MotionProvider'
import { ThemeProvider } from './ThemeProvider'

import type { ReactNode } from 'react'

interface ProvidersProps {
  children: ReactNode
  locale: string
  messages: Record<string, unknown>
}

export function Providers({ children, locale, messages }: ProvidersProps) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ThemeProvider>
        <NuqsAdapter>
          <TooltipProvider>
            <MotionProvider>{children}</MotionProvider>
          </TooltipProvider>
        </NuqsAdapter>
      </ThemeProvider>
    </NextIntlClientProvider>
  )
}
