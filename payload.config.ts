import { vercelPostgresAdapter } from '@payloadcms/db-vercel-postgres'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { authenticated } from '@/access/authenticated'
import { publishedOnly } from '@/access/publishedOnly'
import { siteConfig } from '@/lib/site-config'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  db: vercelPostgresAdapter({
    pool: {
      connectionString: process.env['POSTGRES_URL'] ?? process.env['DATABASE_URI'] ?? '',
    },
  }),
  editor: lexicalEditor({}),
  collections: [
    {
      slug: 'users',
      auth: true,
      access: {
        read: authenticated,
        create: authenticated,
        update: authenticated,
        delete: authenticated,
      },
      fields: [
        { name: 'name', type: 'text' },
        { name: 'role', type: 'select', options: ['admin', 'editor'], defaultValue: 'editor' },
      ],
    },
    {
      slug: 'media',
      upload: {
        mimeTypes: ['image/*', 'video/*', 'application/pdf'],
      },
      access: {
        read: () => true,
        create: authenticated,
        update: authenticated,
        delete: authenticated,
      },
      fields: [{ name: 'alt', type: 'text', required: true }],
    },
    {
      slug: 'pages',
      admin: {
        useAsTitle: 'title',
        group: 'Content',
        livePreview: {
          url: ({ data }) => {
            const slug = (data as Record<string, unknown>)['slug'] as string | undefined
            return `/en/${slug ?? ''}`
          },
        },
        preview: ({ slug }) => {
          const params = new URLSearchParams({
            slug: slug as string,
            collection: 'pages',
            path: `/en/${slug as string}`,
            previewSecret: process.env['PREVIEW_SECRET'] ?? '',
          })
          return `/preview?${params.toString()}`
        },
      },
      access: {
        read: publishedOnly,
        create: authenticated,
        update: authenticated,
        delete: authenticated,
      },
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          admin: { position: 'sidebar' },
        },
        { name: 'content', type: 'richText', localized: true },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'draft',
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
          admin: { position: 'sidebar' },
        },
      ],
      versions: { drafts: { autosave: { interval: 300 } } },
    },
  ],
  globals: [
    {
      slug: 'site-settings',
      fields: [
        { name: 'siteName', type: 'text', defaultValue: siteConfig.name },
        { name: 'siteDescription', type: 'textarea' },
      ],
    },
  ],
  admin: {
    importMap: { baseDir: path.resolve(dirname) },
    user: 'users',
    meta: { titleSuffix: `- ${siteConfig.name} Admin` },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  plugins: [
    vercelBlobStorage({
      collections: { media: true },
      token: process.env['BLOB_READ_WRITE_TOKEN'] ?? '',
    }),
    seoPlugin({
      collections: ['pages'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) =>
        `${String((doc as Record<string, unknown>)['title'] ?? '')} | ${siteConfig.name}`,
      generateDescription: ({ doc }) => String((doc as Record<string, unknown>)['excerpt'] ?? ''),
    }),
  ],
  secret: process.env['PAYLOAD_SECRET'] ?? '',
  typescript: {
    outputFile: path.resolve(dirname, 'src/types/payload-types.ts'),
  },
  sharp,
  localization: {
    locales: [{ label: 'English', code: 'en' }],
    defaultLocale: 'en',
    fallback: true,
  },
})
