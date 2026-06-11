import type { Metadata } from 'next'
import LandingC from './LandingC'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Infrastructure You Own. Intelligence You Control. — Marcus Vance',
  description:
    'AI-powered P2P distributed platform. 1,400+ courses, exclusive podcasts, personal AI advisor. Download the Android APK and own your intelligence network.',
  robots: { index: true, follow: true },
}

export default function LandingCPage() {
  return <LandingC />
}
