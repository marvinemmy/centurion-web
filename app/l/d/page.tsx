import type { Metadata } from 'next'
import LandingD from './LandingD'

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Your Competitors Aren't Waiting. — Marcus Vance",
  description:
    '1,400+ courses, exclusive podcasts, built-in AI advisor. P2P distributed platform. Download the Android APK free — no credit card required.',
  robots: { index: true, follow: true },
}

export default function LandingDPage() {
  return <LandingD />
}
