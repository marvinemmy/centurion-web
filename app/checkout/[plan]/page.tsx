import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { PLANS, type PlanKey } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'
import CheckoutClient from './CheckoutClient'

export const metadata: Metadata = { title: 'Checkout — Marcus Vance' }

export default async function CheckoutPage({ params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params
  if (!Object.keys(PLANS).includes(plan)) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/login?redirect=/checkout/${plan}`)

  const planConfig = PLANS[plan as PlanKey]
  return <CheckoutClient plan={plan as PlanKey} planConfig={planConfig} />
}
