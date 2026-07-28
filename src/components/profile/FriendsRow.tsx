import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Crown } from 'lucide-react'

export interface FriendCard {
  username: string
  display_name: string | null
  avatar_url: string | null
  plan: 'free' | 'pro'
}

export default function FriendsRow({ friends }: { friends: FriendCard[] }) {
  if (friends.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25 }}
      className="mt-4"
    >
      <p className="text-[11px] uppercase tracking-wide text-white/25 mb-2 px-1">Featured</p>
      <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {friends.map((f) => (
          <Link
            key={f.username}
            to={`/${f.username}`}
            className="glass rounded-2xl p-3 flex flex-col items-center text-center shrink-0 w-28 hover:bg-white/[0.06] transition-colors"
          >
            <div className="relative h-12 w-12">
              <div className="h-12 w-12 rounded-full overflow-hidden bg-white/10 border border-white/10">
                {f.avatar_url ? (
                  <img src={f.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-sm font-display">
                    {(f.display_name || f.username).slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              {f.plan === 'pro' && (
                <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-aura-gradient flex items-center justify-center">
                  <Crown className="h-2.5 w-2.5" />
                </span>
              )}
            </div>
            <p className="text-xs mt-2 truncate w-full">{f.display_name || f.username}</p>
            <span className="mt-1.5 text-[10px] text-white/40 rounded-full border border-white/10 px-2 py-0.5">
              View Profile
            </span>
          </Link>
        ))}
      </div>
    </motion.div>
  )
}
