'use client'

import { m, useReducedMotion } from 'motion/react'

import { DURATION, EASE } from '@/lib/animations'
import { cn } from '@/lib/utils'

import type { ReactNode } from 'react'

interface FadeInProps {
  children: ReactNode
  delay?: number
  duration?: number
  className?: string
}

export function FadeIn({
  children,
  delay = 0,
  duration = DURATION.normal,
  className,
}: FadeInProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <m.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: EASE.outQuad,
      }}
      className={cn(className)}
    >
      {children}
    </m.div>
  )
}
