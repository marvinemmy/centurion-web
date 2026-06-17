import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Vault — System Documentation',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
}

export default function VaultLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
