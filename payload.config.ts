import { vercelPostgresAdapter } from '@payloadcms/db-vercel-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import sharp from 'sharp'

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
      fields: [{ name: 'alt', type: 'text', required: true }],
    },
    {
      slug: 'pages',
      admin: { useAsTitle: 'title', group: 'Content' },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          admin: { position: 'sidebar' },
        },
        { name: 'content', type: 'richText' },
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
    },
  ],
  globals: [
    {
      slug: 'site-settings',
      fields: [
        { name: 'siteName', type: 'text', defaultValue: 'Scorechain' },
        { name: 'siteDescription', type: 'textarea' },
      ],
    },
  ],
  admin: {
    importMap: { baseDir: path.resolve(dirname) },
    user: 'users',
    meta: { titleSuffix: '- Scorechain Admin' },
  },
  secret: process.env['PAYLOAD_SECRET'] ?? 'CHANGE-ME-IN-PRODUCTION-PLEASE',
  typescript: {
    outputFile: path.resolve(dirname, 'src/types/payload-types.ts'),
  },
  sharp,
})
