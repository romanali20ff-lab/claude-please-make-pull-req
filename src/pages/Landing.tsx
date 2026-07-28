import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import {
  Sparkles, Palette, Music2, MousePointerClick, Gauge, ShieldCheck,
  ChevronDown, Check, Eye, Hash, Users,
} from 'lucide-react'
import LiveVisitorCount from '@/components/effects/LiveVisitorCount'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'
import ProfilePreviewCard from '@/components/dashboard/ProfilePreviewCard'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { GalaxyBackground } from '@/components/3d/GalaxyBackground'
import { FloatingShapes } from '@/components/3d/FloatingShapes'
import { ThreeDText } from '@/components/3d/ThreeDText'
import { cleanUsername } from '@/lib/username'
import { DEFAULT_PROFILE_STYLE } from '@/types'
import type { Profile, SocialLink, Badge } from '@/types'

const DEMO_PROFILE: Partial<Profile> & Pick<Profile, 'username'> = {
  username: 'wraith',
  display_name: 'wraith',
  bio: 'building things at night',
  avatar_url: null,
  background_type: 'gradient',
  background_value: '#8b5cf6',
  accent_color: '#8b5cf6',
  username_style: 'gradient',
  plan: 'pro',
  view_count: 6239,
  style: {
    ...DEFAULT_PROFILE_STYLE,
    decoration: { id: 'deco-venom', hue_rotation: 0 },
    toggles: { ...DEFAULT_PROFILE_STYLE.toggles },
  },
}

const DEMO_LINKS: SocialLink[] = [
  { id: '1', profile_id: 'demo', platform: 'discord', url: '#', label: null, position: 0 },
  { id: '2', profile_id: 'demo', platform: 'github', url: '#', label: null, position: 1 },
  { id: '3', profile_id: 'demo', platform: 'spotify', url: '#', label: null, position: 2 },
]

const DEMO_BADGES: Badge[] = []

const FEATURES = [
  {
    icon: Palette,
    title: 'Total customization',
    desc: 'Gradient or video backgrounds, particles, snow, rain, glow borders, rainbow usernames — make it unmistakably yours.',
  },
  {
    icon: Sparkles,
    title: 'Motion, everywhere',
    desc: 'Framer Motion micro-interactions and GSAP scroll effects make every card, button and transition feel alive.',
  },
  {
    icon: Music2,
    title: 'Profile music',
    desc: 'Add a track that plays when someone lands on your page. First impressions, with sound.',
  },
  {
    icon: MousePointerClick,
    title: 'Custom cursors',
    desc: 'Trails, glow cursors, or your own custom cursor art — the small details people notice.',
  },
  {
    icon: Gauge,
    title: 'Real analytics',
    desc: 'Views, unique visitors, referrers, devices and countries — know exactly who is finding you.',
  },
  {
    icon: ShieldCheck,
    title: 'OAuth-only accounts',
    desc: 'Sign in with Google or GitHub. No passwords to leak, no accounts to crack.',
  },
]

const FAQS = [
  {
    q: 'Do I need a credit card to sign up?',
    a: 'No. yourpage is free to start — sign in with Google or GitHub and you have a live profile in seconds. Pro is optional.',
  },
  {
    q: 'What do I get with Pro?',
    a: 'Video backgrounds, custom cursors, profile music, unlimited social links, advanced analytics, and priority badge on your profile.',
  },
  {
    q: 'Can I connect Discord?',
    a: 'Yes — after signing in, connect Discord from Settings → Connected Accounts to sync your avatar, banner, and bio automatically.',
  },
  {
    q: 'Can I cancel Pro anytime?',
    a: 'Yes. Pro billing is handled by Whop and you can cancel from your billing portal at any time — no lock-in.',
  },
  {
    q: 'Can I change my username later?',
    a: 'Yes, from Settings → Profile. Your old link stops working immediately, so update anywhere you\'ve shared it.',
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes — every profile is fully responsive, and the dashboard works from your phone\'s browser too.',
  },
  {
    q: 'Is my data safe?',
    a: 'Your data is stored securely with Supabase, and you can delete your account and all associated data at any time from Settings.',
  },
]

function AnimatedStat({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const [display, setDisplay] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const duration = 1200
          const start = performance.now()
          function tick(now: number) {
            const progress = Math.min(1, (now - start) / duration)
            setDisplay(Math.floor(progress * value))
            if (progress < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }
      },
      { threshold: 0.4 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [value])

  return (
    <div ref={ref} className="text-center lg:text-left">
      <div className="font-display text-2xl md:text-3xl font-semibold text-gradient">
        {display.toLocaleString()}{suffix}
      </div>
      <div className="mt-1 text-xs uppercase tracking-wide text-white/40">{label}</div>
    </div>
  )
}

function useParallax() {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  useEffect(() => {
    function onMove(e: MouseEvent) {
      setPos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])
  return pos
}

export default function Landing() {
  const navigate = useNavigate()
  const parallax = useParallax()
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [claimInput, setClaimInput] = useState('')

  function goToClaim(e?: React.FormEvent) {
    e?.preventDefault()
    const clean = cleanUsername(claimInput)
    navigate(clean ? `/login?claim=${clean}` : '/login')
  }

  return (
    <div className="relative min-h-screen bg-grid-glow">
      {/* 3D Galaxy Background */}
      <div className="fixed inset-0 -z-20 pointer-events-none">
        <GalaxyBackground />
      </div>

      {/* 3D Floating Shapes */}
      <div className="fixed inset-0 -z-10 pointer-events-none opacity-40">
        <FloatingShapes />
      </div>

      {/* Theme Toggle */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <Navbar />

      {/* HERO */}
      <section className="relative pt-40 pb-28 px-6 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div
            className="absolute top-[-10%] left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-accent-violet/20 blur-[120px]"
            style={{ transform: `translate(calc(-50% + ${parallax.x * 20}px), ${parallax.y * 20}px)` }}
          />
        </div>

        <div className="mx-auto max-w-6xl grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy + claim */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-white/60 mb-8"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent-violet" />
              Your bio page, reimagined
            </motion.div>

            <ThreeDText
              text="One link. Entirely yours."
              className="font-display text-5xl md:text-6xl font-semibold leading-[1.05] tracking-tight"
            />

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="mt-6 text-lg text-white/50 max-w-xl mx-auto lg:mx-0"
            >
              Build a fast, expressive profile with real motion, live widgets, avatar decorations
              and the details that make it unmistakably you.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="mt-10 flex flex-col items-center lg:items-start gap-4"
            >
              <form onSubmit={goToClaim} className="flex items-center gap-2 glass rounded-full p-1.5 pl-5 w-full max-w-md">
                <span className="text-white/30 text-sm">yourpage.lol/</span>
                <input
                  value={claimInput}
                  onChange={(e) => setClaimInput(e.target.value)}
                  placeholder="username"
                  className="flex-1 bg-transparent outline-none text-sm placeholder:text-white/20"
                  maxLength={20}
                />
                <AnimatedButton type="submit" className="!py-2 !px-5 shrink-0">
                  Claim
                </AnimatedButton>
              </form>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-sm text-white/40 hover:text-white/70 transition-colors"
              >
                See features ↓
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="mt-12 flex items-center justify-center lg:justify-start gap-8"
            >
              <AnimatedStat value={25300} label="creators" suffix="+" />
              <AnimatedStat value={558} label="premium" />
              <AnimatedStat value={1800000} label="profile views" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="mt-6 flex items-center justify-center lg:justify-start gap-2 text-sm text-white/40"
            >
              <Users className="h-4 w-4 text-accent-cyan" />
              <span><LiveVisitorCount profileId="landing-demo" /> browsing now</span>
            </motion.div>
          </div>

          {/* Right: live profile showcase */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.7 }}
            className="relative mx-auto w-full max-w-[340px]"
          >
            <div
              className="absolute -inset-10 -z-10 rounded-full bg-accent-violet/25 blur-[100px]"
              style={{ transform: `translate(${parallax.x * -12}px, ${parallax.y * -12}px)` }}
            />

            <motion.div
              className="absolute -top-4 -right-4 z-10 glass-strong rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium animate-float"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
            >
              <Eye className="h-3.5 w-3.5 text-accent-cyan" />
              6,239
            </motion.div>
            <motion.div
              className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 glass-strong rounded-full px-3 py-1.5 flex items-center gap-1 text-xs font-medium animate-float"
              style={{ animationDelay: '0.6s' }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 }}
            >
              <Hash className="h-3.5 w-3.5 text-accent-violet" />1
            </motion.div>

            <ProfilePreviewCard profile={DEMO_PROFILE} links={DEMO_LINKS} badges={DEMO_BADGES} live tilt />
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-semibold">Built for people who care about detail</h2>
            <p className="mt-4 text-white/50">Every interaction is designed, not defaulted.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <GlassCard className="p-6 h-full">
                  <div className="h-10 w-10 rounded-xl bg-aura-gradient flex items-center justify-center mb-4">
                    <f.icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-medium text-lg">{f.title}</h3>
                  <p className="mt-2 text-sm text-white/45 leading-relaxed">{f.desc}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="px-6 py-24">
        <div className="mx-auto max-w-4xl text-center mb-14">
          <h2 className="font-display text-3xl md:text-4xl font-semibold">Simple pricing</h2>
          <p className="mt-4 text-white/50">Start free. Upgrade when you want the full aura.</p>
        </div>

        <div className="mx-auto max-w-3xl grid md:grid-cols-2 gap-6">
          <GlassCard className="p-8" hoverLift={false}>
            <h3 className="font-medium text-xl">Free</h3>
            <div className="mt-3 font-display text-4xl font-semibold">$0</div>
            <p className="text-sm text-white/40 mt-1">forever</p>
            <ul className="mt-6 space-y-3 text-sm text-white/60">
              {['Custom @username', 'Gradient & particle backgrounds', 'Up to 5 social links', 'Basic analytics', 'Discord account linking'].map((f) => (
                <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-accent-cyan" />{f}</li>
              ))}
            </ul>
            <AnimatedButton variant="secondary" className="w-full mt-8" onClick={() => navigate('/login')}>
              Get started
            </AnimatedButton>
          </GlassCard>

          <GlassCard className="p-8 relative overflow-hidden" glow hoverLift={false}>
            <div className="absolute top-0 right-0 bg-aura-gradient text-xs font-medium px-3 py-1 rounded-bl-xl">
              MOST POPULAR
            </div>
            <h3 className="font-medium text-xl">Pro</h3>
            <div className="mt-3 font-display text-4xl font-semibold">
              $6<span className="text-lg text-white/40 font-normal">/mo</span>
            </div>
            <p className="text-sm text-white/40 mt-1">billed monthly via Whop</p>
            <ul className="mt-6 space-y-3 text-sm text-white/60">
              {['Everything in Free', 'Video & animated backgrounds', 'Custom cursors & cursor trails', 'Profile music player', 'Unlimited social links', 'Advanced analytics + referrers', 'Pro badge on your profile'].map((f) => (
                <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-accent-violet" />{f}</li>
              ))}
            </ul>
            <AnimatedButton className="w-full mt-8" onClick={() => navigate('/pricing')}>
              Upgrade to Pro
            </AnimatedButton>
          </GlassCard>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-6 py-24">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-display text-3xl font-semibold text-center mb-10">Questions</h2>
          <div className="space-y-3">
            {FAQS.map((f, i) => (
              <GlassCard key={f.q} className="overflow-hidden" hoverLift={false}>
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-medium text-sm">{f.q}</span>
                  <motion.span animate={{ rotate: openFaq === i ? 180 : 0 }}>
                    <ChevronDown className="h-4 w-4 text-white/40" />
                  </motion.span>
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-4 text-sm text-white/45">{f.a}</p>
                </motion.div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
