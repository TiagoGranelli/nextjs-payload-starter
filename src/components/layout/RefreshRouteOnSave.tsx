'use client'

import { RefreshRouteOnSave as PayloadRefreshRoute } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

import { env } from '@/lib/env'

export function RefreshRouteOnSave() {
  const router = useRouter()

  return (
    <PayloadRefreshRoute
      refresh={() => {
        router.refresh()
      }}
      serverURL={env.NEXT_PUBLIC_SITE_URL}
    />
  )
}
