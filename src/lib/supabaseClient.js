import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// DEBUG: Log what we're getting from environment variables
console.log('🔍 DEBUG: Checking Supabase configuration...')
console.log('Supabase URL:', supabaseUrl)
console.log('Anon Key exists:', !!supabaseAnonKey)
console.log('Anon Key length:', supabaseAnonKey ? supabaseAnonKey.length : 0)

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ ERROR: Missing Supabase environment variables!')
  console.error('Please check your .env.local file and ensure:')
  console.error('- VITE_SUPABASE_URL is set')
  console.error('- VITE_SUPABASE_ANON_KEY is set')
  console.error('Current values:')
  console.error('  URL:', supabaseUrl || 'MISSING')
  console.error('  Key:', supabaseAnonKey ? 'EXISTS (length: ' + supabaseAnonKey.length + ')' : 'MISSING')
}

if (!supabaseUrl || supabaseUrl.includes('your-project-ref')) {
  console.error('❌ ERROR: Supabase URL is still using placeholder value!')
  console.error('You need to replace it with your actual Supabase project URL')
}

if (!supabaseAnonKey || supabaseAnonKey.includes('your-anon-key')) {
  console.error('❌ ERROR: Supabase Anon Key is still using placeholder value!')
  console.error('You need to replace it with your actual Supabase anon key')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    storageKey: 'coppseries-auth',
    storage: window.localStorage,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})
