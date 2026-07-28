import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { PageLoader } from '@/components/ui/Loader'

/**
 * Landing point for Supabase OAuth redirects (/auth/callback).
 * `supabase.ts` is configured with detectSessionInUrl: true, so the client
 * exchanges the code for a session automatically — we just wait for
 * AuthContext to pick it up and then move on.
 */
export default function AuthCallback() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (loading) return
    navigate(user ? '/dashboard' : '/login', { replace: true })
  }, [user, loading, navigate])

  return <PageLoader />
}
