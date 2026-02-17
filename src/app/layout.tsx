import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '@/styles/globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Scorechain - Blockchain Analytics & Compliance',
    template: '%s | Scorechain',
  },
  description: 'Streamline your digital assets compliance with Scorechain.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100'),
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return children
}
