import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { PageLoader } from '@/components/ui/Loader'

const REDIRECT_URI_KEY = 'yourpage_google_redirect_uri'
const STATE_KEY = 'yourpage_google_oauth_state'

/**
 * Landing point for Google's OAuth redirect (/oauth/google/callback) — this
 * URL is entirely on our own domain, unlike Supabase's default Google login
 * flow which bounces through <project>.supabase.co. See
 * functions/api/oauth/google-token.ts for the server-side half of this.
 */
export default function GoogleCallback() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function run() {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      const state = params.get('state')
      const expectedState = sessionStorage.getItem(STATE_KEY)
      const redirectUri = sessionStorage.getItem(REDIRECT_URI_KEY)
      sessionStorage.removeItem(STATE_KEY)
      sessionStorage.removeItem(REDIRECT_URI_KEY)

      if (params.get('error')) {
        setError('Google sign-in was cancelled.')
        return
      }
      if (!code || !state || !expectedState || state !== expectedState || !redirectUri) {
        setError('Could not verify the sign-in request. Please try again.')
        return
      }

      try {
        const res = await fetch('/api/oauth/google-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirectUri }),
        })

        // The API route may not return JSON at all (e.g. the Cloudflare
        // Function isn't deployed and the SPA's catch-all `_redirects`
        // rule serves index.html instead). Handle that before trying to
        // parse it, and never let a missing/non-string `error` field
        // render as a bare "{}" in the UI.
        const rawText = await res.text()
        let data: { id_token?: string; error?: string } = {}
        try {
          data = rawText ? JSON.parse(rawText) : {}
        } catch {
          console.error('google-token: non-JSON response', { status: res.status, body: rawText.slice(0, 500) })
          setError(
            `Sign-in server error (status ${res.status}). The /api/oauth/google-token function may not be deployed — check the Cloudflare Pages "Functions" tab.`
          )
          return
        }

        if (!res.ok || !data.id_token) {
          const message =
            typeof data.error === 'string' && data.error.trim().length > 0
              ? data.error
              : `Google sign-in failed (status ${res.status}). Please try again.`
          console.error('google-token error response', { status: res.status, data })
          setError(message)
          return
        }

        const { error: signInError } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: data.id_token,
        })
        if (signInError) {
          console.error('signInWithIdToken error', signInError)
          setError(
            signInError.message ||
              'Supabase rejected the Google sign-in. If this persists, check that your Google Client ID is listed under Authorized Client IDs in Supabase → Authentication → Providers → Google.'
          )
          return
        }

        navigate('/dashboard', { replace: true })
      } catch (err) {
        console.error('Google sign-in unexpected error', err)
        setError('Something went wrong signing you in. Please try again.')
      }
    }
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (error) {
    return (
      <div className="min-h-screen bg-base-950 text-white flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-xl font-semibold mb-2">Sign-in failed</h1>
          <p className="text-sm text-white/50 mb-6">{error}</p>
          <a href="/login" className="text-sm text-accent-violet hover:underline">
            Back to login
          </a>
        </div>
      </div>
    )
  }

  return <PageLoader />
}
