import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Crown, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import GlassCard from '@/components/ui/GlassCard'
import { getDecoration } from '@/lib/decorations'
import { DEFAULT_PROFILE_STYLE } from '@/types'
import type { Profile } from '@/types'

const MEDAL_COLORS = ['#facc15', '#cbd5e1', '#f59e0b']

export default function Leaderboard() {
  const [rows, setRows] = useState<Profile[] | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_private', false)
        .eq('is_suspended', false)
        .order('view_count', { ascending: false })
        .limit(50)
      if (!cancelled) setRows((data as Profile[]) ?? [])
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="relative min-h-screen bg-grid-glow">
      <Navbar />

      <section className="relative pt-40 pb-24 px-6">
        <div className="mx-auto max-w-3xl text-center mb-14">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl md:text-5xl font-semibold"
          >
            Leader<span className="text-gradient">board</span>
          </motion.h1>
          <p className="mt-4 text-white/50">The most-viewed profiles on yourpage, updated in real time.</p>
        </div>

        <div className="mx-auto max-w-2xl">
          {rows === null ? (
            <div className="flex justify-center py-24">
              <Loader2 className="h-6 w-6 animate-spin text-white/30" />
            </div>
          ) : rows.length === 0 ? (
            <GlassCard className="p-10 text-center text-white/40 text-sm">
              No public profiles yet — be the first to claim a username.
            </GlassCard>
          ) : (
            <div className="space-y-2">
              {rows.map((p, i) => {
                const style = p.style ?? DEFAULT_PROFILE_STYLE
                const decoration = getDecoration(style.decoration?.id ?? null)
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: Math.min(i, 10) * 0.03, duration: 0.4 }}
                  >
                    <Link to={`/${p.username}`}>
                      <GlassCard className="flex items-center gap-4 px-4 py-3">
                        <div
                          className="w-7 text-center font-display font-semibold text-sm shrink-0"
                          style={{ color: MEDAL_COLORS[i] ?? 'rgba(255,255,255,0.35)' }}
                        >
                          {i + 1}
                        </div>

                        <div
                          className="relative h-11 w-11 shrink-0"
                          style={{ filter: `hue-rotate(${style.decoration?.hue_rotation ?? 0}deg)` }}
                        >
                          <img
                            src={p.avatar_url ?? '/logo.png'}
                            alt=""
                            className="absolute inset-0 h-full w-full rounded-full object-cover bg-white/5"
                          />
                          {decoration.render(p.accent_color ?? '#8b5cf6')}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-sm truncate">{p.display_name || p.username}</span>
                            {p.plan === 'pro' && <Crown className="h-3.5 w-3.5 text-accent-violet shrink-0" />}
                          </div>
                          <p className="text-xs text-white/35 truncate">@{p.username}</p>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-white/40 shrink-0">
                          <Eye className="h-3.5 w-3.5" />
                          {p.view_count.toLocaleString()}
                        </div>
                      </GlassCard>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
