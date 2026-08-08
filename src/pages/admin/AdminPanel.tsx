import { useEffect, useState } from 'react'
import { Shield, Star, Ban, CheckCircle, Users, Flag, Tag, Crown, UserCheck } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'
import Modal from '@/components/ui/Modal'
import { BadgeIcon, badgeColor } from '@/lib/badgeIcons'
import { Navigate } from 'react-router-dom'
import type { Profile, Badge } from '@/types'
import clsx from '@/lib/clsx'

type ReportRow = {
  id: string
  reason: string
  status: string
  created_at: string
  profile_id: string
}

type Stats = {
  totalProfiles: number
  proProfiles: number
  suspendedProfiles: number
  newToday: number
}

export default function AdminPanel() {
  const { profile } = useAuth()
  const [tab, setTab] = useState<'users' | 'reports' | 'featured'>('users')
  const [users, setUsers] = useState<Profile[]>([])
  const [reports, setReports] = useState<ReportRow[]>([])
  const [search, setSearch] = useState('')
  const [allBadges, setAllBadges] = useState<Badge[]>([])
  const [badgeModalUser, setBadgeModalUser] = useState<Profile | null>(null)
  const [userBadgeIds, setUserBadgeIds] = useState<Set<string>>(new Set())
  const [badgeSaving, setBadgeSaving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)

  async function loadStats() {
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)

    const [{ count: totalProfiles }, { count: proProfiles }, { count: suspendedProfiles }, { count: newToday }] =
      await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('plan', 'pro'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_suspended', true),
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfToday.toISOString()),
      ])

    setStats({
      totalProfiles: totalProfiles ?? 0,
      proProfiles: proProfiles ?? 0,
      suspendedProfiles: suspendedProfiles ?? 0,
      newToday: newToday ?? 0,
    })
  }

  async function loadUsers() {
    const query = supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(50)
    const { data, error } = search ? await query.ilike('username', `%${search}%`) : await query
    if (error) setActionError(error.message)
    setUsers((data as Profile[]) ?? [])
  }

  async function loadReports() {
    const { data } = await supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(50)
    setReports((data as ReportRow[]) ?? [])
  }

  async function loadBadgeCatalog() {
    const { data } = await supabase.from('badges').select('*').order('label')
    setAllBadges((data as Badge[]) ?? [])
  }

  useEffect(() => {
    if (!profile?.is_admin) return
    loadStats()
    if (tab === 'users' || tab === 'featured') loadUsers()
    if (tab === 'reports') loadReports()
    loadBadgeCatalog()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, profile?.is_admin, search])

  if (!profile) return null
  if (!profile.is_admin) return <Navigate to="/dashboard" replace />

  async function toggleSuspend(u: Profile) {
    const { error } = await supabase.from('profiles').update({ is_suspended: !u.is_suspended }).eq('id', u.id)
    setActionError(error ? error.message : null)
    loadUsers()
    loadStats()
  }

  async function toggleFeatured(u: Profile) {
    const { error } = await supabase.from('profiles').update({ is_featured: !u.is_featured }).eq('id', u.id)
    setActionError(error ? error.message : null)
    loadUsers()
  }

  async function setPlan(u: Profile, plan: 'free' | 'pro') {
    const { error } = await supabase.from('profiles').update({ plan }).eq('id', u.id)
    setActionError(error ? error.message : null)
    loadUsers()
    loadStats()
  }

  async function resolveReport(r: ReportRow) {
    await supabase.from('reports').update({ status: 'resolved' }).eq('id', r.id)
    loadReports()
  }

  async function openBadgeModal(u: Profile) {
    setBadgeModalUser(u)
    const { data } = await supabase.from('profile_badges').select('badge_id').eq('profile_id', u.id)
    setUserBadgeIds(new Set((data ?? []).map((r) => r.badge_id as string)))
  }

  async function toggleBadge(badge: Badge) {
    if (!badgeModalUser) return
    setBadgeSaving(true)
    const has = userBadgeIds.has(badge.id)
    if (has) {
      await supabase.from('profile_badges').delete().eq('profile_id', badgeModalUser.id).eq('badge_id', badge.id)
      setUserBadgeIds((s) => {
        const next = new Set(s)
        next.delete(badge.id)
        return next
      })
    } else {
      await supabase.from('profile_badges').insert({ profile_id: badgeModalUser.id, badge_id: badge.id })
      setUserBadgeIds((s) => new Set(s).add(badge.id))
    }
    setBadgeSaving(false)
  }

  const statCards = stats
    ? [
        { label: 'Total profiles', value: stats.totalProfiles, icon: Users, color: 'text-accent-cyan' },
        { label: 'Pro subscribers', value: stats.proProfiles, icon: Crown, color: 'text-yellow-400' },
        { label: 'New today', value: stats.newToday, icon: UserCheck, color: 'text-accent-violet' },
        { label: 'Suspended', value: stats.suspendedProfiles, icon: Ban, color: 'text-red-400' },
      ]
    : []

  return (
    <div className="p-8">
      <div className="flex items-center gap-2">
        <Shield className="h-5 w-5 text-accent-violet" />
        <h1 className="font-display text-2xl font-semibold">Admin Panel</h1>
      </div>
      <p className="text-white/40 text-sm mt-1">User management, badges, subscriptions, and moderation.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        {stats === null
          ? Array.from({ length: 4 }).map((_, i) => (
              <GlassCard key={i} className="p-4 h-[84px] animate-pulse" hoverLift={false}>
                <span className="sr-only">Loading…</span>
              </GlassCard>
            ))
          : statCards.map((s) => (
              <GlassCard key={s.label} className="p-4" hoverLift={false}>
                <s.icon className={clsx('h-4 w-4', s.color)} />
                <p className="mt-2 text-2xl font-display font-semibold">{s.value.toLocaleString()}</p>
                <p className="text-xs text-white/40">{s.label}</p>
              </GlassCard>
            ))}
      </div>

      {actionError && (
        <div className="mt-4 flex items-center justify-between gap-3 text-sm text-red-400 glass rounded-xl px-4 py-3 w-fit">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="text-white/40 hover:text-white/80">
            ×
          </button>
        </div>
      )}

      <div className="flex gap-2 mt-6">
        {[
          { id: 'users', label: 'Users', icon: Users },
          { id: 'reports', label: 'Reports', icon: Flag },
          { id: 'featured', label: 'Featured', icon: Star },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium border ${
              tab === t.id ? 'bg-aura-gradient border-transparent' : 'border-white/10 text-white/50'
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {(tab === 'users' || tab === 'featured') && (
        <>
          <input
            className="mt-6 w-full max-w-sm rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm outline-none"
            placeholder="Search username…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="space-y-3 mt-4">
            {(tab === 'featured' ? users.filter((u) => u.is_featured) : users).map((u) => (
              <GlassCard key={u.id} className="p-4 flex items-center justify-between flex-wrap gap-3" hoverLift={false}>
                <div className="flex items-center gap-3 min-w-0">
                  {u.avatar_url ? (
                    <img src={u.avatar_url} className="h-9 w-9 rounded-full" alt="" />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-white/10" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm truncate">
                      @{u.username} {u.plan === 'pro' && <span className="text-accent-violet">· Pro</span>}
                    </p>
                    <p className="text-xs text-white/30">{u.view_count} views · {u.is_suspended ? 'Suspended' : 'Active'}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setPlan(u, u.plan === 'pro' ? 'free' : 'pro')}
                    className={clsx(
                      'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors',
                      u.plan === 'pro' ? 'bg-aura-gradient border-transparent' : 'border-white/10 text-white/50 hover:text-white'
                    )}
                    title="Toggle Pro subscription"
                  >
                    <Crown className="h-3.5 w-3.5" /> {u.plan === 'pro' ? 'Pro' : 'Make Pro'}
                  </button>
                  <AnimatedButton variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => openBadgeModal(u)}>
                    <Tag className="h-3.5 w-3.5" /> Badges
                  </AnimatedButton>
                  <AnimatedButton variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => toggleFeatured(u)}>
                    <Star className="h-3.5 w-3.5" /> {u.is_featured ? 'Unfeature' : 'Feature'}
                  </AnimatedButton>
                  <AnimatedButton variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => toggleSuspend(u)}>
                    <Ban className="h-3.5 w-3.5" /> {u.is_suspended ? 'Unsuspend' : 'Suspend'}
                  </AnimatedButton>
                </div>
              </GlassCard>
            ))}
          </div>
        </>
      )}

      {tab === 'reports' && (
        <div className="space-y-3 mt-6">
          {reports.length === 0 && <p className="text-sm text-white/30">No reports.</p>}
          {reports.map((r) => (
            <GlassCard key={r.id} className="p-4 flex items-center justify-between flex-wrap gap-3" hoverLift={false}>
              <div>
                <p className="text-sm">{r.reason}</p>
                <p className="text-xs text-white/30">Status: {r.status} · {new Date(r.created_at).toLocaleString()}</p>
              </div>
              {r.status !== 'resolved' && (
                <AnimatedButton variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => resolveReport(r)}>
                  <CheckCircle className="h-3.5 w-3.5" /> Mark resolved
                </AnimatedButton>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      <Modal open={!!badgeModalUser} onClose={() => setBadgeModalUser(null)} title={badgeModalUser ? `Badges for @${badgeModalUser.username}` : ''}>
        <div className="space-y-2">
          {allBadges.length === 0 && <p className="text-sm text-white/30">No badges in the catalog yet — add rows to the `badges` table.</p>}
          {allBadges.map((b) => {
            const color = badgeColor(b.slug)
            const active = userBadgeIds.has(b.id)
            return (
              <button
                key={b.id}
                disabled={badgeSaving}
                onClick={() => toggleBadge(b)}
                className={clsx(
                  'flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-50',
                  active ? 'border-white/20 bg-white/[0.06]' : 'border-white/10 hover:bg-white/[0.03]'
                )}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{ color, backgroundColor: `${color}1a`, boxShadow: `0 0 8px -1px ${color}90` }}
                >
                  <BadgeIcon icon={b.icon} className="h-4 w-4" />
                </span>
                <span className="flex-1 text-sm">{b.label}</span>
                <span
                  className={clsx(
                    'relative h-5 w-9 rounded-full transition-colors shrink-0',
                    active ? 'bg-aura-gradient' : 'bg-white/10'
                  )}
                >
                  <span className={clsx('absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform', active ? 'translate-x-4' : 'translate-x-0.5')} />
                </span>
              </button>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}
