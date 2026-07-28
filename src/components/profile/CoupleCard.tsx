import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'

export interface CouplePartner {
  username: string
  display_name: string | null
  avatar_url: string | null
}

function Avatar({ p }: { p: CouplePartner }) {
  return (
    <div className="h-14 w-14 rounded-full overflow-hidden bg-white/10 border border-white/10 shrink-0">
      {p.avatar_url ? (
        <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
      ) : (
        <div className="h-full w-full flex items-center justify-center text-lg font-display">
          {(p.display_name || p.username).slice(0, 1).toUpperCase()}
        </div>
      )}
    </div>
  )
}

export default function CoupleCard({ self, partner }: { self: CouplePartner; partner: CouplePartner }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass rounded-2xl p-4 mt-4"
    >
      <div className="flex items-center justify-center gap-4">
        <Avatar p={self} />
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Heart className="h-5 w-5 text-pink-400 fill-pink-400" />
        </motion.div>
        <Avatar p={partner} />
      </div>
      <p className="text-center text-xs text-white/40 mt-3">
        Paired with{' '}
        <Link to={`/${partner.username}`} className="text-white/70 hover:text-white underline underline-offset-2">
          @{partner.username}
        </Link>
      </p>
    </motion.div>
  )
}
