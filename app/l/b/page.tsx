import type { Metadata } from 'next'
import LandingB from './LandingB'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Stop Preparing. Start Executing. — Marcus Vance App',
  description:
    'Your system is ready. Courses, AI, tools — all in one place. Download the Marcus Vance app and run. Zero friction. Instant access. Real results.',
  robots: { index: true, follow: true },
}

export default function LandingBPage() {
  return <LandingB />
}
