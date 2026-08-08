import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Users, Crown, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { startProCheckout } from '@/lib/checkout'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'

type Step = 'name' | 'invite' | 'pro'

export default function Onboarding() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('name')
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [saving, setSaving] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const invitedBy = typeof window !== 'undefined' ? localStorage.getItem('yourpage_invited_by') : null

  useEffect(() => {
    if (profile?.display_name) setDisplayName(profile.display_name)
  }, [profile?.display_name])

  async function finishOnboarding() {
    if (!user) return
    await supabase.from('profiles').update({ onboarding_completed: true }).eq('id', user.id)
    localStorage.removeItem('yourpage_invited_by')
    await refreshProfile()
    navigate('/dashboard', { replace: true })
  }

  async function handleNameNext() {
    if (!user) return
    const trimmed = displayName.trim()
    setSaving(true)
    if (trimmed) {
      await supabase.from('profiles').update({ display_name: trimmed }).eq('id', user.id)
    }
    setSaving(false)
    setStep('invite')
  }

  async function handleUpgrade() {
    if (!user) return
    setCheckoutLoading(true)
    try {
      await startProCheckout(user.id, user.email ?? null)
      // startProCheckout redirects the browser away, so nothing else to do.
    } catch {
      setCheckoutLoading(false)
      // If checkout fails to start, just let them continue — Pro is optional.
      finishOnboarding()
    }
  }

  const steps: Step[] = ['name', 'invite', 'pro']
  const stepIndex = steps.indexOf(step)

  return (
    <div className="min-h-screen bg-grid-glow flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= stepIndex ? 'w-8 bg-aura-gradient' : 'w-4 bg-white/15'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 'name' && (
            <motion.div
              key="name"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <GlassCard className="p-8 text-center" glow hoverLift={false}>
                <Sparkles className="h-8 w-8 text-accent-violet mx-auto mb-4" />
                <h1 className="font-display text-2xl font-semibold">Welcome to yourpage.lol</h1>
                <p className="mt-2 text-sm text-white/50">
                  What name should show on your profile? You can always change this later.
                </p>
                <input
                  autoFocus
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Display name"
                  maxLength={32}
                  className="mt-6 w-full rounded-xl glass px-4 py-3 text-center text-white placeholder:text-white/30 outline-none focus:ring-2 focus:ring-accent-violet/50"
                />
                <AnimatedButton className="w-full mt-6" onClick={handleNameNext} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </AnimatedButton>
              </GlassCard>
            </motion.div>
          )}

          {step === 'invite' && (
            <motion.div
              key="invite"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <GlassCard className="p-8 text-center" glow hoverLift={false}>
                <Users className="h-8 w-8 text-accent-cyan mx-auto mb-4" />
                {invitedBy ? (
                  <>
                    <h1 className="font-display text-2xl font-semibold">
                      You were invited by <span className="text-gradient">@{invitedBy}</span>
                    </h1>
                    <p className="mt-2 text-sm text-white/50">
                      Say hi — and once your page is live, you can invite friends of your own from Settings.
                    </p>
                  </>
                ) : (
                  <>
                    <h1 className="font-display text-2xl font-semibold">You're one of a kind</h1>
                    <p className="mt-2 text-sm text-white/50">
                      No one invited you this time — but once your page is live, you'll get your own referral
                      link to share.
                    </p>
                  </>
                )}
                <AnimatedButton className="w-full mt-6" onClick={() => setStep('pro')}>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </AnimatedButton>
              </GlassCard>
            </motion.div>
          )}

          {step === 'pro' && (
            <motion.div
              key="pro"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <GlassCard className="p-8 text-center" glow hoverLift={false}>
                <Crown className="h-8 w-8 text-yellow-400 mx-auto mb-4" />
                <h1 className="font-display text-2xl font-semibold">Want to stand out?</h1>
                <p className="mt-2 text-sm text-white/50">
                  Pro unlocks video backgrounds, custom cursors, unlimited links and more. Totally optional —
                  you can upgrade any time from Billing.
                </p>
                <AnimatedButton className="w-full mt-6" onClick={handleUpgrade} disabled={checkoutLoading}>
                  {checkoutLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Upgrade to Pro
                </AnimatedButton>
                <button
                  onClick={finishOnboarding}
                  className="w-full mt-3 py-2 text-sm text-white/40 hover:text-white/70 transition-colors"
                >
                  Skip for now
                </button>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
