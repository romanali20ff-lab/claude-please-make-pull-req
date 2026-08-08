import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  profileError: string | null
  isPro: boolean
  refreshProfile: () => Promise<void>
  signInWithGoogle: () => Promise<void>
  signInWithGitHub: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function suggestUsername(user: User): string {
  const meta = user.user_metadata || {}
  const base =
    meta.user_name || meta.preferred_username || (user.email ? user.email.split('@')[0] : 'user')
  return String(base)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 20) || `user${user.id.slice(0, 6)}`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState<string | null>(null)

  async function loadOrCreateProfile(u: User) {
    const { data: existing, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', u.id)
      .maybeSingle()

    if (error && error.code !== 'PGRST116') {
      console.error('Error loading profile', error)
      setProfileError(error.message)
      return
    }

    if (existing) {
      setProfileError(null)
      setProfile(existing as Profile)
      return
    }

    // First login: bootstrap a profile row for this user. If they went through
    // the "claim a username" step on /login, honor that choice — otherwise
    // fall back to something derived from their OAuth profile.
    const pending = localStorage.getItem('yourpage_claim_username')
    let username = suggestUsername(u)
    if (pending && /^[a-z0-9_]{3,20}$/.test(pending)) {
      const { data: taken } = await supabase.from('profiles').select('id').eq('username', pending).maybeSingle()
      if (!taken) username = pending
    }
    localStorage.removeItem('yourpage_claim_username')
    const { data: created, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: u.id,
        username,
        display_name: u.user_metadata?.full_name || u.user_metadata?.name || username,
        avatar_url: u.user_metadata?.avatar_url || null,
        plan: 'free',
        onboarding_completed: false,
      })
      .select('*')
      .single()

    if (!insertError && created) {
      // If this browser landed on ?ref=CODE before signing up (captured by
      // App.tsx into localStorage), record the referral and stash the
      // referrer's username so the onboarding wizard can say "invited by".
      const refCode = localStorage.getItem('yourpage_ref_code')
      if (refCode) {
        localStorage.removeItem('yourpage_ref_code')
        const { data: referrer } = await supabase
          .from('profiles')
          .select('id, username')
          .eq('referral_code', refCode)
          .maybeSingle()
        if (referrer && referrer.id !== created.id) {
          await supabase.from('referrals').insert({
            referrer_id: referrer.id,
            referred_id: created.id,
          })
          localStorage.setItem('yourpage_invited_by', referrer.username)
        }
      }
    }

    if (insertError) {
      console.error('Error creating profile', insertError)
      // A duplicate-key error here means a profile row already exists but the
      // select above failed for some other reason (e.g. a bad/missing column
      // or an RLS policy issue) — surface that instead of a silent blank page.
      setProfileError(
        insertError.message.includes('duplicate')
          ? 'Your profile already exists but could not be loaded. Please refresh the page.'
          : insertError.message
      )
      return
    }
    setProfileError(null)
    setProfile(created as Profile)
  }

  async function refreshProfile() {
    if (!user) return
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
    if (data) setProfile(data as Profile)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setUser(data.session?.user ?? null)
      if (data.session?.user) {
        loadOrCreateProfile(data.session.user).finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    }).catch((err) => {
      // Without this catch, a network/config failure here (e.g. missing or
      // invalid VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY on the deployed
      // site) leaves `loading` stuck at `true` forever — every route gated
      // by ProtectedRoute then shows an infinite loading screen with no
      // indication anything went wrong.
      console.error('Failed to get Supabase session — check VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY:', err)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setUser(newSession?.user ?? null)
      if (newSession?.user) {
        setLoading(true)
        loadOrCreateProfile(newSession.user).finally(() => setLoading(false))
      } else {
        setProfile(null)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function signInWithGoogle() {
    // Deliberately NOT supabase.auth.signInWithOAuth() here — that redirects
    // through https://<project>.supabase.co/auth/v1/authorize, which is the
    // "supabase shows its URL" problem. Instead we send the browser straight
    // to Google with OUR domain as the redirect_uri, exchange the code for
    // an id_token server-side (functions/api/oauth/google-token.ts), and
    // finish with signInWithIdToken — a background API call, never a visible
    // redirect. No Supabase Pro / custom domain required.
     const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '324306892711-3nt5p8s5ar3eqc96b8lu5tpoahr7he56.apps.googleusercontent.com'
    if (!clientId) {
      console.error('Missing VITE_GOOGLE_CLIENT_ID — set it in your Cloudflare Pages build environment variables.')
      return
    }
    const redirectUri = `${window.location.origin}/oauth/google/callback`
    const state = crypto.randomUUID()
    sessionStorage.setItem('yourpage_google_oauth_state', state)
    sessionStorage.setItem('yourpage_google_redirect_uri', redirectUri)

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    authUrl.searchParams.set('client_id', clientId)
    authUrl.searchParams.set('redirect_uri', redirectUri)
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('scope', 'openid email profile')
    authUrl.searchParams.set('state', state)
    authUrl.searchParams.set('prompt', 'select_account')
    window.location.href = authUrl.toString()
  }

  async function signInWithGitHub() {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  async function signOut() {
    await supabase.auth.signOut()
    setProfile(null)
  }

  const isPro = profile?.plan === 'pro'

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        profileError,
        isPro,
        refreshProfile,
        signInWithGoogle,
        signInWithGitHub,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
