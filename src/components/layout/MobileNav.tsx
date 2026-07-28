import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, Palette, Link2, BarChart3, Menu } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import clsx from '@/lib/clsx'

const PRIMARY = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/dashboard/appearance', label: 'Style', icon: Palette },
  { to: '/dashboard/links', label: 'Links', icon: Link2 },
  { to: '/dashboard/analytics', label: 'Stats', icon: BarChart3 },
]

const MORE = [
  { to: '/dashboard/profile', label: 'Edit Profile' },
  { to: '/dashboard/gallery', label: 'Gallery' },
  { to: '/dashboard/badges', label: 'Badges' },
  { to: '/dashboard/friends', label: 'Friends' },
  { to: '/dashboard/connected', label: 'Connected Accounts' },
  { to: '/dashboard/settings', label: 'Settings' },
  { to: '/dashboard/billing', label: 'Billing' },
]

/**
 * Fixed bottom navigation bar shown only on small screens; mirrors the
 * desktop Sidebar so the dashboard remains fully usable on mobile.
 */
export default function MobileNav() {
  const { profile } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-strong border-t border-white/10 px-2 py-2">
        <div className="flex items-center justify-around">
          {PRIMARY.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] transition-colors',
                  isActive ? 'text-white' : 'text-white/40'
                )
              }
            >
              {({ isActive }: { isActive: boolean }) => (
                <>
                  <motion.span
                    animate={isActive ? { scale: 1.1, y: -2 } : { scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  >
                    <item.icon className="h-5 w-5" />
                  </motion.span>
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
          <button
            onClick={() => setOpen(true)}
            className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] text-white/40"
            aria-label="More"
          >
            <Menu className="h-5 w-5" />
            More
          </button>
        </div>
      </nav>

      {open && (
        <motion.div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="w-full glass-strong rounded-t-3xl p-6 pb-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/20" />
            <div className="space-y-1">
              {MORE.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/5"
                >
                  {item.label}
                </NavLink>
              ))}
              {profile?.is_admin && (
                <NavLink
                  to="/dashboard/admin"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/5"
                >
                  Admin Panel
                </NavLink>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  )
}
