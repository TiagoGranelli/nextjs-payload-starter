import { describe, expect, it } from 'vitest'

import { cn } from '@/lib/utils'

describe('cn utility', () => {
  it('merges class names correctly', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles conditional classes', () => {
    const isActive = 1 < 2
    const isHidden = 1 > 2

    expect(cn('base', isActive && 'active', isHidden && 'hidden')).toBe('base active')
  })

  it('resolves Tailwind conflicts', () => {
    expect(cn('px-4', 'px-6')).toBe('px-6')
  })
})
