import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Crown, X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const NUDGE_AFTER_MS = 15 * 60 * 1000 // 15 minutes
const SNOOZE_MS = 24 * 60 * 60 * 1000 // don't show again for 24h once dismissed
const LAST_SHOWN_KEY = 'yourpage_upgrade_nudge_last_shown'
const SESSION_START_KEY = 'yourpage_session_start'

/**
 * Floating "Upgrade to Pro" card. Shows once a Pro-eligible (free) user has
 * been active in the dashboard for 15+ minutes, at most once per 24h.
 * Free feature, keeps clear of JoinDiscordPrompt by using a different corner.
 */
export default function UpgradeNudge() {
  const { isPro, user } = useAuth()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!user || isPro) return

    if (!sessionStorage.getItem(SESSION_START_KEY)) {
      sessionStorage.setItem(SESSION_START_KEY, String(Date.now()))
    }
    const sessionStart = Number(sessionStorage.getItem(SESSION_START_KEY))

    function maybeShow() {
      const lastShown = Number(localStorage.getItem(LAST_SHOWN_KEY) || 0)
      const elapsed = Date.now() - sessionStart
      if (elapsed >= NUDGE_AFTER_MS && Date.now() - lastShown >= SNOOZE_MS) {
        setVisible(true)
        localStorage.setItem(LAST_SHOWN_KEY, String(Date.now()))
      }
    }

    const remaining = Math.max(0, NUDGE_AFTER_MS - (Date.now() - sessionStart))
    const timer = setTimeout(maybeShow, remaining)
    return () => clearTimeout(timer)
  }, [user, isPro])

  if (isPro) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 right-6 z-50 w-72 rounded-2xl glass-strong shadow-glow p-4"
        >
          <button
            onClick={() => setVisible(false)}
            className="absolute top-3 right-3 text-white/40 hover:text-white/80"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
          <Crown className="h-6 w-6 text-yellow-400 mb-2" />
          <p className="text-sm font-medium text-white">Enjoying yourpage.lol?</p>
          <p className="text-xs text-white/50 mt-1">
            Upgrade to Pro for video backgrounds, custom cursors, unlimited links and more.
          </p>
          <Link
            to="/pricing"
            onClick={() => setVisible(false)}
            className="mt-3 inline-flex items-center justify-center w-full rounded-full bg-aura-gradient text-white text-xs font-medium py-2 hover:shadow-glow-cyan transition-shadow"
          >
            Upgrade to Pro
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
