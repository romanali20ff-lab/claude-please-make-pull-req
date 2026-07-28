import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { supabase } from '@/lib/supabase'

/**
 * "X viewing now" badge, backed by Supabase Realtime Presence — every open
 * tab on this profile joins a `presence:profile:{id}` channel with a random
 * key, and the badge shows the live count of tracked keys. No extra table
 * or polling needed; presence state clears automatically when a tab closes.
 */
export default function LiveVisitorCount({ profileId }: { profileId: string }) {
  const [count, setCount] = useState(1)

  useEffect(() => {
    const channel = supabase.channel(`presence:profile:${profileId}`, {
      config: { presence: { key: Math.random().toString(36).slice(2) } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        setCount(Math.max(1, Object.keys(state).length))
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          channel.track({ online_at: new Date().toISOString() })
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [profileId])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-2.5 py-1 mt-2"
    >
      <Eye className="h-3 w-3 text-white/40" />
      <span className="text-[11px] text-white/60">{count} viewing now</span>
    </motion.div>
  )
}
