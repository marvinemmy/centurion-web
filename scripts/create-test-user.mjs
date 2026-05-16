import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://vymqilweddwdsqqoyqaq.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o',
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const TEST_EMAIL = 'test@marcusvance.com'
const TEST_PASSWORD = 'Test1234!'

async function main() {
  // List existing users to find and delete any test accounts
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({ perPage: 200 })
  if (listErr) { console.error('List error:', listErr); process.exit(1) }

  const existing = listData.users.filter(u =>
    u.email === TEST_EMAIL || u.email === 'test1@marcusvance.com'
  )

  for (const u of existing) {
    console.log(`Deleting existing user: ${u.email} (${u.id})`)
    const { error } = await supabase.auth.admin.deleteUser(u.id)
    if (error) console.error('  Delete error:', error)
    else console.log('  Deleted.')
  }

  // Create fresh user with password auth
  console.log(`\nCreating ${TEST_EMAIL} with password auth...`)
  const { data, error } = await supabase.auth.admin.createUser({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: 'Test User' },
  })

  if (error) { console.error('Create error:', error); process.exit(1) }

  const userId = data.user.id
  console.log(`Created user: ${userId}`)

  // Upsert into profiles with lifetime plan
  const { error: profileErr } = await supabase
    .from('profiles')
    .upsert({ id: userId, email: TEST_EMAIL, plan: 'lifetime', full_name: 'Test User' }, { onConflict: 'id' })

  if (profileErr) console.error('Profile upsert error:', profileErr)
  else console.log('Profile set to lifetime plan.')

  console.log('\n✅ Done! Login at http://localhost:3000/login')
  console.log(`   Email:    ${TEST_EMAIL}`)
  console.log(`   Password: ${TEST_PASSWORD}`)
}

main()
