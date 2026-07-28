import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Send, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { GuestbookEntry } from '@/types'

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function Guestbook({ profileId, accentColor = '#8b5cf6' }: { profileId: string; accentColor?: string }) {
  const [entries, setEntries] = useState<GuestbookEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    const { data } = await supabase
      .from('guestbook_entries')
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false })
      .limit(20)
    setEntries((data as GuestbookEntry[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId])

  async function submit() {
    const cleanName = name.trim().slice(0, 40)
    const cleanMessage = message.trim().slice(0, 300)
    if (!cleanName || !cleanMessage) return
    setPosting(true)
    setError(null)
    const { error: insertError } = await supabase
      .from('guestbook_entries')
      .insert({ profile_id: profileId, name: cleanName, message: cleanMessage })
    setPosting(false)
    if (insertError) {
      setError('Could not post — try again.')
      return
    }
    setMessage('')
    await load()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass rounded-2xl p-4 mt-4"
    >
      <div className="flex items-center gap-2 mb-3">
        <MessageSquare className="h-4 w-4" style={{ color: accentColor }} />
        <h3 className="text-sm font-medium">Guestbook</h3>
      </div>

      <div className="flex flex-col gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="Your name"
          className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs outline-none"
        />
        <div className="flex gap-2">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={300}
            placeholder="Leave a message…"
            className="flex-1 min-w-0 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs outline-none"
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
          <button
            onClick={submit}
            disabled={posting || !name.trim() || !message.trim()}
            className="shrink-0 rounded-xl px-3 flex items-center justify-center text-white disabled:opacity-40"
            style={{ backgroundColor: accentColor }}
          >
            {posting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </button>
        </div>
        {error && <p className="text-[10px] text-red-400">{error}</p>}
      </div>

      <div className="mt-4 space-y-3 max-h-56 overflow-y-auto pr-1 [scrollbar-width:thin]">
        {loading ? (
          <p className="text-xs text-white/30">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-xs text-white/25">No messages yet — be the first to sign the guestbook.</p>
        ) : (
          entries.map((e) => (
            <div key={e.id} className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-white/80">{e.name}</span>
                <span className="text-[10px] text-white/25">{timeAgo(e.created_at)}</span>
              </div>
              <p className="text-xs text-white/50 mt-0.5 break-words">{e.message}</p>
            </div>
          ))
        )}
      </div>
    </motion.div>
  )
}
