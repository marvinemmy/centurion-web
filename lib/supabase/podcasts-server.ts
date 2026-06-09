import { createClient } from '@supabase/supabase-js'

export function createPodcastServiceClient() {
  const url = process.env.NEXT_PUBLIC_PODCAST_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.PODCAST_SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  return createClient(url, key, { auth: { persistSession: false } })
}
