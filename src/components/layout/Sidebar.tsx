import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, UserRound, Palette, Link2, Users, UserPlus2, BarChart3, Settings as SettingsIcon,
  CreditCard, LogOut, Crown, Shield, Images, BadgeCheck,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import clsx from '@/lib/clsx'

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/profile', label: 'Edit Profile', icon: UserRound },
  { to: '/dashboard/appearance', label: 'Appearance', icon: Palette },
  { to: '/dashboard/links', label: 'Social Links', icon: Link2 },
  { to: '/dashboard/gallery', label: 'Gallery', icon: Images },
  { to: '/dashboard/badges', label: 'Badges', icon: BadgeCheck },
  { to: '/dashboard/friends', label: 'Friends', icon: UserPlus2 },
  { to: '/dashboard/connected', label: 'Connected Accounts', icon: Users },
  { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/settings', label: 'Settings', icon: SettingsIcon },
  { to: '/dashboard/billing', label: 'Billing', icon: CreditCard },
]

export default function Sidebar() {
  const { profile, signOut, isPro } = useAuth()

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col h-screen sticky top-0 border-r border-white/5 px-4 py-6">
      <div className="flex items-center gap-2 px-2 mb-8">
        <img src="/logo.png" alt="yourpage" className="h-7 w-7 drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
        <span className="font-display font-semibold text-gradient">yourpage</span>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                isActive ? 'bg-white/8 text-white' : 'text-white/50 hover:text-white hover:bg-white/5'
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
        {profile?.is_admin && (
          <NavLink
            to="/dashboard/admin"
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                isActive ? 'bg-white/8 text-white' : 'text-white/50 hover:text-white hover:bg-white/5'
              )
            }
          >
            <Shield className="h-4 w-4" />
            Admin Panel
          </NavLink>
        )}
      </nav>

      <div className="mt-6 space-y-3">
        {!isPro && (
          <NavLink
            to="/dashboard/billing"
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm bg-aura-gradient text-white"
          >
            <Crown className="h-4 w-4" /> Upgrade to Pro
          </NavLink>
        )}
        <div className="flex items-center gap-3 px-2">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} className="h-8 w-8 rounded-full" alt="" />
          ) : (
            <div className="h-8 w-8 rounded-full bg-white/10" />
          )}
          <div className="min-w-0">
            <p className="text-sm truncate">{profile?.display_name || profile?.username}</p>
            <p className="text-xs text-white/30 truncate">@{profile?.username}</p>
          </div>
          <button onClick={signOut} className="ml-auto text-white/30 hover:text-white" aria-label="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
