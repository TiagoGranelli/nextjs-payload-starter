import { getTranslations } from 'next-intl/server'

export default async function HomePage() {
  const t = await getTranslations('home')

  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{t('hero.title')}</h1>
      <p className="text-muted-foreground mt-4 text-lg">{t('hero.subtitle')}</p>
    </div>
  )
}
