import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Loader2 } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'
import { useAuth } from '@/contexts/AuthContext'
import { startWhopCheckout } from '@/lib/whop'
import { useNavigate } from 'react-router-dom'

export default function Pricing() {
  const { user, isPro } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleUpgrade() {
    if (!user) {
      navigate('/login')
      return
    }
    setError(null)
    setLoading(true)
    try {
      await startWhopCheckout(user.id, user.email ?? null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong starting checkout.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-grid-glow">
      <Navbar />
      <section className="pt-40 pb-24 px-6">
        <div className="mx-auto max-w-2xl text-center mb-14">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl md:text-5xl font-semibold"
          >
            Go <span className="text-gradient">Pro</span>
          </motion.h1>
          <p className="mt-4 text-white/50">
            Billed securely through Whop. Cancel anytime from your billing portal.
          </p>
        </div>

        <div className="mx-auto max-w-md">
          <GlassCard className="p-8" glow hoverLift={false}>
            <h3 className="font-medium text-xl">Pro plan</h3>
            <div className="mt-3 font-display text-4xl font-semibold">
              $6<span className="text-lg text-white/40 font-normal">/mo</span>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-white/60">
              {[
                'Video & animated backgrounds',
                'Custom cursors & cursor trails',
                'Profile music player',
                'Unlimited social links',
                'Advanced analytics + referrers',
                'Pro badge on your profile',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-accent-violet" />
                  {f}
                </li>
              ))}
            </ul>

            {isPro ? (
              <div className="mt-8 text-center text-sm text-accent-cyan glass rounded-xl py-3">
                You're already Pro — thank you!
              </div>
            ) : (
              <AnimatedButton className="w-full mt-8" onClick={handleUpgrade} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {user ? 'Upgrade with Whop' : 'Sign in to upgrade'}
              </AnimatedButton>
            )}
            {error && <p className="mt-3 text-xs text-red-400 text-center">{error}</p>}
          </GlassCard>
        </div>
      </section>
      <Footer />
    </div>
  )
}
