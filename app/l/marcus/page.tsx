import type { Metadata } from 'next'
import MarcusAI from '@/components/MarcusAI'

export const metadata: Metadata = {
  title: 'Marcus AI — Your Centurion Intelligence',
  description: 'Ask Marcus anything. Real-time web search, weather, course recommendations, and more — your personal AI assistant powered by Centurion.',
  robots: { index: false, follow: false },
}

export default function MarcusPage() {
  return <MarcusAI />
}
