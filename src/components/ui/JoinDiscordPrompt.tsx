import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const SHOW_AFTER_MS = 60 * 1000 // small delay so it doesn't ambush people on load
const DISMISSED_KEY = 'yourpage_discord_prompt_dismissed'

/**
 * Separate, independently-dismissible prompt inviting the user to join the
 * official yourpage.lol Discord server (distinct from a profile owner's own
 * `discord_invite_url`, which is set per-profile). Configure the invite via
 * VITE_DISCORD_SERVER_INVITE — the prompt is skipped entirely if unset.
 */
export default function JoinDiscordPrompt() {
  const { user } = useAuth()
  const [visible, setVisible] = useState(false)
  const inviteUrl = import.meta.env.VITE_DISCORD_SERVER_INVITE as string | undefined

  useEffect(() => {
    if (!user || !inviteUrl) return
    if (localStorage.getItem(DISMISSED_KEY)) return
    const timer = setTimeout(() => setVisible(true), SHOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [user, inviteUrl])

  function dismiss() {
    setVisible(false)
    localStorage.setItem(DISMISSED_KEY, '1')
  }

  if (!inviteUrl) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 left-6 z-50 w-72 rounded-2xl glass-strong shadow-glow p-4"
        >
          <button
            onClick={dismiss}
            className="absolute top-3 right-3 text-white/40 hover:text-white/80"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="text-sm font-medium text-white">Join the community</p>
          <p className="text-xs text-white/50 mt-1">
            Hang out with other yourpage.lol users, get help, and see new features first.
          </p>
          <a
            href={inviteUrl}
            target="_blank"
            rel="noreferrer"
            onClick={dismiss}
            className="mt-3 inline-flex items-center justify-center w-full rounded-full glass text-white text-xs font-medium py-2 hover:border-white/20 transition-colors"
          >
            Join our Discord
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
