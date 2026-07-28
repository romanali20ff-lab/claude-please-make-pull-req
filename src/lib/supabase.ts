import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  // Warn loudly in the console instead of throwing — createClient() throws
  // synchronously on an invalid URL, which previously crashed the whole app
  // at import time (blank/black screen with no error shown to the user).
  // A placeholder URL keeps the client constructible; auth calls will just
  // fail gracefully later instead of taking down the entire page.
  console.error(
    'Missing Supabase env vars. Set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in your Cloudflare Pages project settings (or .env locally), then rebuild.'
  )
}

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
)
