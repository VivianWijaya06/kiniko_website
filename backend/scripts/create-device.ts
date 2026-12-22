import 'dotenv/config'
import { createHash, randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const [name, location = ''] = process.argv.slice(2)
if (!name) {
  console.error('Usage: npm run create-device -- "KINIKO MAXHUB" "Room 1"')
  process.exitCode = 1
} else if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before creating a device.')
  process.exitCode = 1
} else {
  const token = randomBytes(32).toString('base64url')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data, error } = await client
    .from('devices')
    .insert({ name, location, token_hash: tokenHash })
    .select('id, name, location')
    .single()

  if (error) {
    console.error(`Device creation failed: ${error.message}`)
    process.exitCode = 1
  } else {
    console.log(JSON.stringify({ ...data, deviceToken: token }, null, 2))
    console.log('Save this token securely; it is shown only once.')
  }
}
