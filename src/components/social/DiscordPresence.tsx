import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface LanyardActivity {
  name: string
  type: number
  details?: string
  state?: string
}

interface LanyardData {
  discord_status: 'online' | 'idle' | 'dnd' | 'offline'
  activities: LanyardActivity[]
}

const STATUS_COLOR: Record<LanyardData['discord_status'], string> = {
  online: '#3ba55d',
  idle: '#faa61a',
  dnd: '#ed4245',
  offline: '#747f8d',
}

const STATUS_LABEL: Record<LanyardData['discord_status'], string> = {
  online: 'Online',
  idle: 'Idle',
  dnd: 'Do Not Disturb',
  offline: 'Offline',
}

/**
 * Live Discord status dot + current activity, powered by the free public
 * Lanyard API (https://lanyard.rest). Lanyard only tracks presence for
 * users who have joined its Discord server, so if a lookup comes back
 * empty this renders nothing rather than showing a broken/empty card.
 */
export default function DiscordPresence({ discordId }: { discordId: string }) {
  const [data, setData] = useState<LanyardData | null>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function poll() {
      try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`)
        const json = await res.json()
        if (!cancelled) {
          if (json?.success) setData(json.data)
          setChecked(true)
        }
      } catch {
        if (!cancelled) setChecked(true)
      }
    }
    poll()
    const interval = setInterval(poll, 20000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [discordId])

  if (!checked || !data) return null

  const activity = data.activities?.find((a) => a.type !== 4) // skip custom status text, prefer game/app activity

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className="glass rounded-2xl p-3 mt-4 flex items-center gap-3"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        {data.discord_status === 'online' && (
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
            style={{ backgroundColor: STATUS_COLOR[data.discord_status] }}
          />
        )}
        <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ backgroundColor: STATUS_COLOR[data.discord_status] }} />
      </span>
      <div className="min-w-0 text-left">
        <p className="text-xs font-medium text-white/80">{STATUS_LABEL[data.discord_status]} on Discord</p>
        {activity && (
          <p className="text-[11px] text-white/40 truncate">
            {activity.name}
            {activity.details ? ` — ${activity.details}` : ''}
          </p>
        )}
      </div>
    </motion.div>
  )
}
