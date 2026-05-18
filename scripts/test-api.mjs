#!/usr/bin/env node
// Quick test: does the Claude Code OAuth token work with the Anthropic SDK?
import Anthropic from '@anthropic-ai/sdk'

const OAUTH_TOKEN = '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'
const API_KEY = process.env.ANTHROPIC_API_KEY || OAUTH_TOKEN

console.log('Testing Anthropic API...')
console.log('Key prefix:', API_KEY.substring(0, 20) + '...')

try {
  const client = new Anthropic({ apiKey: API_KEY })
  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 100,
    messages: [{ role: 'user', content: 'Say "API OK" in 3 words max.' }]
  })
  console.log('✅ API works! Response:', msg.content[0].text)
} catch (err) {
  console.log('❌ API failed:', err.status, err.message)

  // Try with claude.ai OAuth endpoint
  console.log('\nTrying OAuth bearer approach...')
  try {
    const client2 = new Anthropic({
      apiKey: 'placeholder',
      defaultHeaders: { 'Authorization': `Bearer ${OAUTH_TOKEN}`, 'anthropic-beta': 'oauth-2025-04-20' }
    })
    const msg2 = await client2.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 100,
      messages: [{ role: 'user', content: 'Say "API OK" in 3 words max.' }]
    })
    console.log('✅ OAuth bearer works! Response:', msg2.content[0].text)
  } catch (err2) {
    console.log('❌ OAuth bearer also failed:', err2.status, err2.message)
    console.log('\n⚠️  Add ANTHROPIC_API_KEY to .env.local:')
    console.log('   Get your key at: https://console.anthropic.com')
  }
}
