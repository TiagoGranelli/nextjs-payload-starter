import { siteConfig } from '@/lib/site-config'

import type { Metadata } from 'next'

export function generatePageMetadata({
  title,
  description,
  image,
  path,
  type = 'website',
}: {
  title: string
  description: string
  image?: string
  path: string
  type?: 'website' | 'article'
}): Metadata {
  const url = `${siteConfig.url}${path}`
  const ogImage = image ?? `${siteConfig.url}${siteConfig.ogImage}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      type,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}
