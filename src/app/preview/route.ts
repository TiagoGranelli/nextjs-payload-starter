import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import configPromise from '@payload-config'

import type { PayloadRequest } from 'payload'

export async function GET(
  req: Request & {
    cookies: { get: (name: string) => { value: string } | undefined }
  },
): Promise<Response> {
  const payload = await getPayload({ config: configPromise })

  const { searchParams } = new URL(req.url)
  const path = searchParams.get('path')
  const collection = searchParams.get('collection')
  const slug = searchParams.get('slug')
  const previewSecret = searchParams.get('previewSecret')

  if (previewSecret !== process.env.PREVIEW_SECRET) {
    return new Response('You are not allowed to preview this page', { status: 403 })
  }

  if (!path || !collection || !slug) {
    return new Response('Missing required parameters: path, collection, slug', { status: 400 })
  }

  if (!path.startsWith('/')) {
    return new Response('Path must be a relative URL starting with /', { status: 400 })
  }

  try {
    const user = await payload.auth({
      req: req as unknown as PayloadRequest,
      headers: req.headers,
    })

    const draft = await draftMode()

    if (!user.user) {
      draft.disable()
      return new Response('You are not allowed to preview this page', { status: 403 })
    }

    draft.enable()
    redirect(path)
  } catch {
    return new Response('Error verifying authentication', { status: 500 })
  }
}
