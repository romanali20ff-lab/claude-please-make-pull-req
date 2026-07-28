import { motion } from 'framer-motion'
import type { Badge } from '@/types'
import { BadgeIcon } from '@/lib/badgeIcons'

export default function BadgeRow({ badges }: { badges: Badge[] }) {
  if (badges.length === 0) return null
  return (
    <div className="flex items-center gap-2 flex-wrap justify-center">
      {badges.map((b, i) => (
        <motion.div
          key={b.id}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.15, y: -1 }}
          transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
          className="group relative flex h-5 w-5 items-center justify-center text-white/90"
        >
          <BadgeIcon icon={b.icon} className="h-4 w-4 drop-shadow-[0_0_5px_rgba(255,255,255,0.65)]" />

          {/* Hover tooltip, e.g. "Staff" — dark pill, matches reference badge row */}
          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#141419] border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-1 group-hover:opacity-100 z-10">
            {b.label}
            <span className="absolute left-1/2 top-full -translate-x-1/2 h-1.5 w-1.5 rotate-45 bg-[#141419] border-r border-b border-white/10" />
          </span>
        </motion.div>
      ))}
    </div>
  )
}
