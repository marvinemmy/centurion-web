import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { LP_VARIANTS, getVariantContent, type LpVariant } from '@/lib/ab'
import LpPage from '@/components/lp/LpPage'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'

export const revalidate = 3600

interface Props {
  params: Promise<{ variant: string }>
}

export async function generateStaticParams() {
  return LP_VARIANTS.map((variant) => ({ variant }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { variant } = await params
  if (!LP_VARIANTS.includes(variant as LpVariant)) return {}
  const locale = await getLocale()
  const content = getVariantContent(variant as LpVariant, locale)
  return {
    title: content.meta.title,
    description: content.meta.desc,
    robots: { index: false, follow: false }, // no-index LP variants (avoid duplicate content)
    openGraph: {
      title: content.meta.title,
      description: content.meta.desc,
      type: 'website',
    },
  }
}

export default async function LandingPage({ params }: Props) {
  const { variant } = await params

  if (!LP_VARIANTS.includes(variant as LpVariant)) {
    notFound()
  }

  const locale = await getLocale()
  const t = await getTranslations('lp')

  const content = getVariantContent(variant as LpVariant, locale)

  // Gather shared UI strings from messages/
  const uiStrings: Record<string, string> = {
    dl: t('dl'),
    dlSub: t('dlSub'),
    noCc: t('noCc'),
    howTitle: t('howTitle'),
    howEyebrow: t('howEyebrow'),
    s1n: t('s1n'), s1t: t('s1t'), s1d: t('s1d'),
    s2n: t('s2n'), s2t: t('s2t'), s2d: t('s2d'),
    s3n: t('s3n'), s3t: t('s3t'), s3d: t('s3d'),
    featEyebrow: t('featEyebrow'),
    f1t: t('f1t'), f1d: t('f1d'),
    f2t: t('f2t'), f2d: t('f2d'),
    f3t: t('f3t'), f3d: t('f3d'),
    statU: t('statU'), statC: t('statC'), statR: t('statR'), statP: t('statP'),
    tEyebrow: t('tEyebrow'), tTitle: t('tTitle'),
    stick: t('stick'), stickBtn: t('stickBtn'),
    lastEyebrow: t('lastEyebrow'), lastNote: t('lastNote'),
    proof: t('proof'),
  }

  return (
    <>
      <Nav />
      <main style={{ paddingBottom: 64 }}>
        <LpPage
          content={content}
          variant={variant as LpVariant}
          locale={locale}
          uiStrings={uiStrings}
        />
      </main>
      <Footer />
    </>
  )
}
