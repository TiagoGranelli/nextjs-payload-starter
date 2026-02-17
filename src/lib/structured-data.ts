import { env } from '@/lib/env'

import type {
  WithContext,
  Organization,
  WebSite,
  BreadcrumbList,
  Article,
  FAQPage,
} from 'schema-dts'

const BASE_URL = env.NEXT_PUBLIC_SITE_URL

export function organizationJsonLd(): WithContext<Organization> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Scorechain',
    url: BASE_URL,
    logo: `${BASE_URL}/logo.png`,
    description: 'Blockchain analytics and compliance platform',
    sameAs: ['https://www.linkedin.com/company/scorechain', 'https://x.com/scorechain'],
  }
}

export function websiteJsonLd(): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Scorechain',
    url: BASE_URL,
  }
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[],
): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${BASE_URL}${item.path}`,
    })),
  }
}

export function articleJsonLd({
  title,
  description,
  path,
  datePublished,
  dateModified,
  image,
}: {
  title: string
  description: string
  path: string
  datePublished: string
  dateModified?: string
  image?: string
}): WithContext<Article> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url: `${BASE_URL}${path}`,
    datePublished,
    dateModified: dateModified ?? datePublished,
    image: image ?? `${BASE_URL}/og-default.jpg`,
    author: organizationJsonLd(),
    publisher: organizationJsonLd(),
  }
}

export function faqJsonLd(questions: { question: string; answer: string }[]): WithContext<FAQPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer,
      },
    })),
  }
}
