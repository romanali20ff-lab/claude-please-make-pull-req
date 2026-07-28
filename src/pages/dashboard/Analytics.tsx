import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Eye, MousePointerClick, Globe, Monitor, Smartphone, Tablet, ArrowUpRight, Calendar } from 'lucide-react'
import GlassCard from '@/components/ui/GlassCard'
import { ViewsLineChart, ViewsHeatmap } from '@/components/dashboard/AnalyticsCharts'

function generateDays(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (n - 1 - i))
    return {
      date: d.toISOString().slice(0, 10),
      views: Math.floor(Math.random() * 80) + 10,
    }
  })
}

const DEMO_DATA = {
  totalViews: 12843,
  uniqueVisitors: 3452,
  totalClicks: 2156,
  avgTime: '2m 34s',
  viewsByDay: generateDays(30),
  countries: [
    { country: 'United States', flag: '🇺🇸', count: 4521 },
    { country: 'United Kingdom', flag: '🇬🇧', count: 2103 },
    { country: 'Germany', flag: '🇩🇪', count: 1432 },
    { country: 'Canada', flag: '🇨🇦', count: 987 },
    { country: 'Australia', flag: '🇦🇺', count: 654 },
  ],
  referrers: [
    { domain: 'twitter.com', count: 2341 },
    { domain: 'discord.com', count: 1542 },
    { domain: 'github.com', count: 987 },
    { domain: 'reddit.com', count: 654 },
    { domain: 'Direct / unknown', count: 6321 },
  ],
  devices: [
    { name: 'Desktop', count: 45 },
    { name: 'Mobile', count: 48 },
    { name: 'Tablet', count: 7 },
  ],
  browsers: [
    { name: 'Chrome', count: 52 },
    { name: 'Safari', count: 22 },
    { name: 'Firefox', count: 14 },
    { name: 'Edge', count: 8 },
    { name: 'Other', count: 4 },
  ],
}

function StatCard({ icon: Icon, label, value, delay }: { icon: any; label: string; value: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <GlassCard className="p-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-accent-violet/20 flex items-center justify-center">
            <Icon className="h-5 w-5 text-accent-violet" />
          </div>
          <div>
            <p className="text-xs text-white/40">{label}</p>
            <p className="text-xl font-semibold text-white mt-0.5">{value}</p>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  )
}

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-white/60 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / max) * 100}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-sm text-white/40 w-12 text-right">{value}%</span>
    </div>
  )
}

export default function Analytics() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-white/40 mt-1">Your profile performance at a glance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Eye} label="Total Views" value={DEMO_DATA.totalViews.toLocaleString()} delay={0} />
        <StatCard icon={Globe} label="Unique Visitors" value={DEMO_DATA.uniqueVisitors.toLocaleString()} delay={0.1} />
        <StatCard icon={MousePointerClick} label="Link Clicks" value={DEMO_DATA.totalClicks.toLocaleString()} delay={0.2} />
        <StatCard icon={Calendar} label="Avg. Time" value={DEMO_DATA.avgTime} delay={0.3} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <GlassCard className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Views over time</h3>
            <ViewsLineChart data={DEMO_DATA.viewsByDay} />
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <GlassCard className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Views heatmap</h3>
            <ViewsHeatmap data={generateDays(90)} />
          </GlassCard>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <GlassCard className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Top Countries</h3>
            <div className="space-y-3">
              {DEMO_DATA.countries.map((c) => (
                <div key={c.country} className="flex items-center justify-between">
                  <span className="text-sm text-white/70"><span className="mr-2">{c.flag}</span>{c.country}</span>
                  <span className="text-sm text-white/40">{c.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <GlassCard className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Top Referrers</h3>
            <div className="space-y-3">
              {DEMO_DATA.referrers.map((r) => (
                <div key={r.domain} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm text-white/70">
                    <ArrowUpRight className="h-3.5 w-3.5 text-white/30" />
                    {r.domain}
                  </span>
                  <span className="text-sm text-white/40">{r.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <GlassCard className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Devices</h3>
            <div className="space-y-3">
              {DEMO_DATA.devices.map((d) => (
                <BarRow key={d.name} label={d.name} value={d.count} max={48} color="#8b5cf6" />
              ))}
            </div>
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <GlassCard className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Browsers</h3>
            <div className="space-y-3">
              {DEMO_DATA.browsers.map((b) => (
                <BarRow key={b.name} label={b.name} value={b.count} max={52} color="#06b6d4" />
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}
