import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import AnimatedButton from '@/components/ui/AnimatedButton'
import { DiscordLogo } from '@/lib/brandIcons'

export const DISCORD_INVITE_URL = 'https://discord.gg/CxgACTNxdD'

export default function Navbar() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="fixed top-0 inset-x-0 z-50 px-4 pt-4"
    >
      <div className="mx-auto max-w-6xl glass rounded-2xl px-5 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg">
          <img
            src="/logo.png"
            alt="yourpage"
            className="h-7 w-7 drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]"
            onError={(e) => {
              // If the logo asset is missing or blocked, hide the broken
              // image icon and keep the wordmark visible.
              e.currentTarget.style.display = 'none'
            }}
          />
          <span className="text-gradient">yourpage</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-white/70">
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors flex items-center gap-1.5"
          >
            <DiscordLogo className="h-4 w-4" />
            Discord
          </a>
          <Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link>
          <Link to="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <AnimatedButton variant="secondary" className="!px-4 !py-2" onClick={() => navigate('/dashboard')}>
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="h-6 w-6 rounded-full" />
              ) : null}
              Dashboard
            </AnimatedButton>
          ) : (
            <AnimatedButton className="!px-5 !py-2" onClick={() => navigate('/login')}>
              Get started
            </AnimatedButton>
          )}
        </div>
      </div>
    </motion.header>
  )
}
