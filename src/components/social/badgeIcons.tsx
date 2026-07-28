import {
  Users,
  Rocket,
  Crown,
  Star,
  Shield,
  Wrench,
  BadgeCheck,
  Gem,
  Code2,
  Handshake,
  Heart,
  Flame,
  Bug,
  Trophy,
  HelpCircle,
  DollarSign,
  Tag,
  GraduationCap,
  Send,
  Gamepad2,
  Target,
  Gift,
  Sparkles,
  Infinity as InfinityIcon,
  type LucideIcon,
} from 'lucide-react'

export const BADGE_ICON: Record<string, LucideIcon> = {
  users: Users,
  rocket: Rocket,
  crown: Crown,
  star: Star,
  shield: Shield,
  wrench: Wrench,
  badge_check: BadgeCheck,
  gem: Gem,
  code: Code2,
  handshake: Handshake,
  heart: Heart,
  flame: Flame,
  bug: Bug,
  trophy: Trophy,
  help: HelpCircle,
  dollar: DollarSign,
  tag: Tag,
  graduation_cap: GraduationCap,
  send: Send,
  gamepad: Gamepad2,
  target: Target,
  gift: Gift,
  sparkles: Sparkles,
  infinity: InfinityIcon,
}

// Some badges render a raw emoji glyph instead of a Lucide icon (e.g. the
// staff badge's hammer + screwdriver). Keyed by the same `icon` string that
// lives on the `badges` row.
export const BADGE_EMOJI: Record<string, string> = {
  staff: '🔨🪛',
  pumpkin: '🎃',
}

// Each badge gets its own distinct color so the row reads clearly at a
// glance — no two badges share a hue.
export const BADGE_COLOR: Record<string, string> = {
  server_member: '#22d3ee', // cyan
  server_booster: '#f472b6', // pink
  owner: '#facc15', // gold
  staff: '#60a5fa', // blue
  verified: '#38bdf8', // sky
  vip: '#c084fc', // violet
  moderator: '#2dd4bf', // teal
  developer: '#a3e635', // lime
  partner: '#fb923c', // orange
  early_supporter: '#fb7185', // rose
  og: '#f97316', // ember
  bug_hunter: '#4ade80', // green
  legend: '#eab308', // amber
  helper: '#38bdf8', // sky
  donor: '#34d399', // emerald
  sponsor: '#facc15', // gold
  student: '#818cf8', // indigo
  translator: '#22d3ee', // cyan
  gamer: '#f472b6', // pink
  premium: '#eab308', // amber
  first_100: '#a78bfa', // violet
  spooky: '#fb923c', // pumpkin orange
}

export function badgeIcon(icon: string): LucideIcon {
  return BADGE_ICON[icon] ?? Star
}

export function badgeEmoji(icon: string): string | null {
  return BADGE_EMOJI[icon] ?? null
}

export function badgeColor(slug: string): string {
  return BADGE_COLOR[slug] ?? '#8b5cf6'
}

/**
 * Renders a badge's icon, whether it's a Lucide icon or an emoji glyph
 * (like the staff badge's hammer + screwdriver). Use this instead of
 * `badgeIcon()` directly wherever a badge icon is displayed.
 */
export function BadgeIcon({ icon, className }: { icon: string; className?: string }) {
  const emoji = badgeEmoji(icon)
  if (emoji) {
    return (
      <span className={className} style={{ lineHeight: 1 }} role="img" aria-hidden="true">
        {emoji}
      </span>
    )
  }
  const Icon = badgeIcon(icon)
  return <Icon className={className} />
}
