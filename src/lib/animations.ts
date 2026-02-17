export const EASE = {
  outQuad: [0.25, 0.46, 0.45, 0.94] as const,
  outCubic: [0.215, 0.61, 0.355, 1] as const,
  outQuart: [0.165, 0.84, 0.44, 1] as const,
  inOutCubic: [0.645, 0.045, 0.355, 1] as const,
} as const

export const DURATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
} as const

export const STAGGER = {
  fast: 0.05,
  normal: 0.1,
  slow: 0.15,
} as const
