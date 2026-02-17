'use client'

import dynamic from 'next/dynamic'

import { cn } from '@/lib/utils'

import type { ComponentType } from 'react'

const Player = dynamic(() => import('@remotion/player').then((mod) => mod.Player), { ssr: false })

interface RemotionPlayerProps {
  component: ComponentType<Record<string, unknown>>
  durationInFrames: number
  compositionWidth?: number
  compositionHeight?: number
  fps?: number
  inputProps?: Record<string, unknown>
  className?: string
}

export function RemotionPlayer({
  component,
  durationInFrames,
  compositionWidth = 1920,
  compositionHeight = 1080,
  fps = 30,
  inputProps,
  className,
}: RemotionPlayerProps) {
  return (
    <div className={cn('w-full', className)}>
      <Player
        component={component}
        durationInFrames={durationInFrames}
        compositionWidth={compositionWidth}
        compositionHeight={compositionHeight}
        fps={fps}
        inputProps={inputProps}
        style={{ width: '100%' }}
        controls
      />
    </div>
  )
}
