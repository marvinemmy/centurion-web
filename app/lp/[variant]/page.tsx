import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { LP_VARIANTS, getVariantContent, type LpVariant } from '@/lib/ab'
import LpPage from '@/components/lp/LpPage'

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
    // App details
    appDetailsEyebrow: t('appDetailsEyebrow'), appDetailsTitle: t('appDetailsTitle'), appDetailsSub: t('appDetailsSub'),
    cat1: t('cat1'), cat1desc: t('cat1desc'),
    cat2: t('cat2'), cat2desc: t('cat2desc'),
    cat3: t('cat3'), cat3desc: t('cat3desc'),
    cat4: t('cat4'), cat4desc: t('cat4desc'),
    cat5: t('cat5'), cat5desc: t('cat5desc'),
    podcastDetail: t('podcastDetail'),
    quizBadge: t('quizBadge'), offlineBadge: t('offlineBadge'),
    syncBadge: t('syncBadge'), aiBadge: t('aiBadge'),
    // Credits
    creditsEyebrow: t('creditsEyebrow'), creditsTitle: t('creditsTitle'), creditsSub: t('creditsSub'),
    p2pTitle: t('p2pTitle'), p2pSub: t('p2pSub'),
    p2pStep1: t('p2pStep1'), p2pStep2: t('p2pStep2'), p2pStep3: t('p2pStep3'), p2pStep4: t('p2pStep4'),
    p2pGoal: t('p2pGoal'),
    creditsFreeLabel: t('creditsFreeLabel'), creditsInstantLabel: t('creditsInstantLabel'), creditsOr: t('creditsOr'),
    gemsTitle: t('gemsTitle'), gemsSub: t('gemsSub'),
    gemsItem1: t('gemsItem1'), gemsItem2: t('gemsItem2'), gemsItem3: t('gemsItem3'), gemsItem4: t('gemsItem4'),
    gemsCta: t('gemsCta'),
    gemsUnlimitedLabel: t('gemsUnlimitedLabel'),
    // About Marcus
    aboutEyebrow: t('aboutEyebrow'), aboutTitle: t('aboutTitle'), aboutSub: t('aboutSub'),
    aboutStat1: t('aboutStat1'), aboutStat1Label: t('aboutStat1Label'),
    aboutStat2: t('aboutStat2'), aboutStat2Label: t('aboutStat2Label'),
    aboutStat3: t('aboutStat3'), aboutStat3Label: t('aboutStat3Label'),
    aboutStat4: t('aboutStat4'), aboutStat4Label: t('aboutStat4Label'),
    v1title: t('v1title'), v1desc: t('v1desc'),
    v2title: t('v2title'), v2desc: t('v2desc'),
    v3title: t('v3title'), v3desc: t('v3desc'),
    v4title: t('v4title'), v4desc: t('v4desc'),
    aboutQuote: t('aboutQuote'),
    aboutTimeline2014: t('aboutTimeline2014'), aboutTimeline2016: t('aboutTimeline2016'),
    aboutTimeline2020: t('aboutTimeline2020'), aboutTimeline2026: t('aboutTimeline2026'),
  }

  return (
    <main>
      <LpPage
        content={content}
        variant={variant as LpVariant}
        locale={locale}
        uiStrings={uiStrings}
      />
    </main>
  )
}
