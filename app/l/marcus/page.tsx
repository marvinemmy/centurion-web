import type { Metadata } from 'next'
import MarcusAI from '@/components/MarcusAI'

export const metadata: Metadata = {
  title: 'Marcus AI — Your Personal Intelligence',
  description: 'Ask Marcus anything. Real-time web search, weather, course recommendations, and more — your personal AI assistant powered by Marcus Vance.',
  robots: { index: false, follow: false },
}

export default function MarcusPage() {
  return <MarcusAI />
}
