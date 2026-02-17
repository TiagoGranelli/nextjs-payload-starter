import { env } from '@/lib/env'
import '@/styles/globals.css'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: {
    default: 'Scorechain - Blockchain Analytics & Compliance',
    template: '%s | Scorechain',
  },
  description: 'Streamline your digital assets compliance with Scorechain.',
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return children
}
