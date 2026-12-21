import { createClient } from '@supabase/supabase-js'

let client

export function isSupabaseConfigured() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
}

export function getSupabaseClient() {
  if (client) return client
  const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = import.meta.env
  if (!VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }
  client = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
  return client
}

export function getPublicUser(user) {
  const metadata = user.user_metadata ?? {}
  const email = user.email ?? ''
  const name = metadata.name ?? metadata.full_name ?? email.split('@')[0] ?? 'Guru'
  return {
    id: user.id,
    username: metadata.username ?? email,
    email,
    name,
    shortName: metadata.short_name ?? name,
  }
}
