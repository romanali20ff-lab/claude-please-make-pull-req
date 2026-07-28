import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Github, ArrowRight, Check, X, Loader2, Pencil } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { cleanUsername, isValidUsername } from '@/lib/username'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'

const PENDING_USERNAME_KEY = 'yourpage_claim_username'

type Availability = 'idle' | 'checking' | 'available' | 'taken' | 'invalid'

export default function Login() {
  const { user, loading, signInWithGoogle, signInWithGitHub } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const claimParam = params.get('claim')

  const [step, setStep] = useState<'username' | 'provider'>(claimParam ? 'username' : 'provider')
  const [username, setUsername] = useState(claimParam ? cleanUsername(claimParam) : '')
  const [availability, setAvailability] = useState<Availability>('idle')

  useEffect(() => {
    if (!loading && user) navigate('/dashboard', { replace: true })
  }, [user, loading, navigate])

  // Debounced availability check whenever the username field changes.
  useEffect(() => {
    if (!username) {
      setAvailability('idle')
      return
    }
    if (!isValidUsername(username)) {
      setAvailability('invalid')
      return
    }
    setAvailability('checking')
    const handle = setTimeout(async () => {
      const { data } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle()
      setAvailability(data ? 'taken' : 'available')
    }, 400)
    return () => clearTimeout(handle)
  }, [username])

  function confirmUsername(e?: React.FormEvent) {
    e?.preventDefault()
    if (availability !== 'available') return
    localStorage.setItem(PENDING_USERNAME_KEY, username)
    setStep('provider')
  }

  function skipToSignIn() {
    localStorage.removeItem(PENDING_USERNAME_KEY)
    setStep('provider')
  }

  return (
    <div className="min-h-screen bg-grid-glow flex items-center justify-center px-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-accent-violet/25 blur-[120px] animate-aurora" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-accent-cyan/20 blur-[120px] animate-aurora" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative w-full max-w-sm"
      >
        <GlassCard strong className="p-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <img src="/logo.png" alt="yourpage" className="h-8 w-8 drop-shadow-[0_0_10px_rgba(139,92,246,0.6)]" />
            <span className="font-display text-xl font-semibold text-gradient">yourpage</span>
          </div>

          <AnimatePresence mode="wait">
            {step === 'username' ? (
              <motion.div
                key="username"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="font-display text-2xl font-semibold mt-4">Claim your page</h1>
                <p className="text-sm text-white/40 mt-2">
                  Pick a username. You can change it later in settings.
                </p>

                <form onSubmit={confirmUsername} className="mt-8 text-left">
                  <div className="flex items-center rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 focus-within:border-accent-violet/60 transition-colors">
                    <span className="text-white/30 text-sm">yourpage.lol/</span>
                    <input
                      autoFocus
                      value={username}
                      onChange={(e) => setUsername(cleanUsername(e.target.value))}
                      placeholder="yourname"
                      maxLength={20}
                      className="flex-1 bg-transparent outline-none text-sm placeholder:text-white/20 min-w-0"
                    />
                  </div>

                  <div className="h-5 mt-2 flex items-center gap-1.5 text-xs pl-1">
                    {availability === 'checking' && (
                      <span className="text-white/30 flex items-center gap-1.5">
                        <Loader2 className="h-3 w-3 animate-spin" /> Checking availability…
                      </span>
                    )}
                    {availability === 'available' && (
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <Check className="h-3 w-3" /> @{username} is available
                      </span>
                    )}
                    {availability === 'taken' && (
                      <span className="text-red-400 flex items-center gap-1.5">
                        <X className="h-3 w-3" /> @{username} is already taken
                      </span>
                    )}
                    {availability === 'invalid' && username.length > 0 && (
                      <span className="text-white/30">3-20 characters: letters, numbers, underscore</span>
                    )}
                  </div>

                  <AnimatedButton
                    type="submit"
                    className="w-full justify-center mt-4"
                    disabled={availability !== 'available'}
                  >
                    Continue <ArrowRight className="h-4 w-4" />
                  </AnimatedButton>
                </form>

                <button
                  onClick={skipToSignIn}
                  className="text-xs text-white/30 hover:text-white/60 transition-colors mt-6"
                >
                  Already have a page? Sign in instead
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="provider"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="font-display text-2xl font-semibold mt-4">
                  {username ? 'Almost there' : 'Welcome back'}
                </h1>
                <p className="text-sm text-white/40 mt-2">
                  {username ? (
                    <>
                      Claiming <span className="text-white/70">@{username}</span> —{' '}
                      <button
                        onClick={() => setStep('username')}
                        className="inline-flex items-center gap-1 text-accent-violet hover:underline"
                      >
                        edit <Pencil className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    'Sign in to build and manage your bio page.'
                  )}
                </p>

                <div className="mt-8 space-y-3">
                  <AnimatedButton variant="secondary" className="w-full justify-center" onClick={signInWithGoogle}>
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
                      <path
                        fill="#EA4335"
                        d="M12 10.8v3.9h5.5c-.24 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.15.8 3.88 1.5l2.65-2.55C16.9 3.6 14.7 2.6 12 2.6 6.9 2.6 2.8 6.7 2.8 11.4S6.9 20.2 12 20.2c6.9 0 9.4-4.85 9.4-7.4 0-.5-.05-.87-.12-1.24H12z"
                      />
                    </svg>
                    Continue with Google
                  </AnimatedButton>
                  <AnimatedButton variant="secondary" className="w-full justify-center" onClick={signInWithGitHub}>
                    <Github className="h-4 w-4" />
                    Continue with GitHub
                  </AnimatedButton>
                </div>

                {!claimParam && (
                  <button
                    onClick={() => setStep('username')}
                    className="text-xs text-white/30 hover:text-white/60 transition-colors mt-6"
                  >
                    Don't have a page yet? Claim a username
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-xs text-white/30 mt-8">
            By continuing you agree to our Terms and Privacy Policy.
          </p>
        </GlassCard>
      </motion.div>
    </div>
  )
}
