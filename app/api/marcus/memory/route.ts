import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ memories: [] })

    const { data } = await supabase
      .from('marcus_memory')
      .select('id, category, key, value, updated_at')
      .eq('user_id', user.id)
      .order('category')
      .order('updated_at', { ascending: false })

    return NextResponse.json({ memories: data ?? [] })
  } catch {
    return NextResponse.json({ memories: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { category, key, value } = await req.json()
    if (!category || !key || !value) {
      return NextResponse.json({ error: 'category, key and value required' }, { status: 400 })
    }

    const { error } = await supabase.from('marcus_memory').upsert(
      {
        user_id:    user.id,
        category,
        key:        String(key).toLowerCase().trim().slice(0, 100),
        value:      String(value).slice(0, 500),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,key' }
    )
    if (error) throw error

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Save failed' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { key } = await req.json()
    if (!key) return NextResponse.json({ error: 'key required' }, { status: 400 })

    await supabase.from('marcus_memory').delete()
      .eq('user_id', user.id)
      .eq('key', String(key).toLowerCase().trim())

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
  }
}
