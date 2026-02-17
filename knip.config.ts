import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  ignore: [
    'src/components/ui/**',
    'src/app/(payload)/**',
    'src/components/motion/FadeIn.tsx',
    'src/components/remotion/RemotionPlayer.tsx',
    'src/lib/animations.ts',
    'src/lib/metadata.ts',
    'src/hooks/use-mobile.ts',
    'src/components/layout/RefreshRouteOnSave.tsx',
    'src/components/layout/JsonLd.tsx',
    'src/lib/structured-data.ts',
    '.lighthouserc.cjs',
  ],
  ignoreExportsUsedInFile: {
    type: true,
  },
  ignoreDependencies: [
    '@remotion/cli',
    '@base-ui/react',
    '@hookform/resolvers',
    '@radix-ui/react-icons',
    '@remotion/player',
    'cmdk',
    'date-fns',
    'embla-carousel-react',
    'input-otp',
    'lucide-react',
    'react-day-picker',
    'react-hook-form',
    'react-resizable-panels',
    'recharts',
    'remotion',
    'sonner',
    'vaul',
    '@next/bundle-analyzer',
    '@testing-library/react',
    '@testing-library/user-event',
    '@payloadcms/live-preview-react',
    'schema-dts',
  ],
  ignoreBinaries: ['only-allow'],
}

export default config
