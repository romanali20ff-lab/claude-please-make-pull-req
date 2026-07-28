import {
  Shield,
  Handshake,
  Sparkles,
  Bug,
  Home,
  Clock,
  Users2,
  Code2,
  Gavel,
  Zap,
  Gift,
  type LucideIcon,
} from 'lucide-react'

/**
 * Bit flags from Discord's `public_flags` field on the user object.
 * https://discord.com/developers/docs/resources/user#user-object-user-flags
 */
const DISCORD_FLAGS: { bit: number; label: string; icon: LucideIcon; color: string }[] = [
  { bit: 1 << 0, label: 'Discord Staff', icon: Shield, color: '#5865f2' },
  { bit: 1 << 1, label: 'Partnered Server Owner', icon: Handshake, color: '#5865f2' },
  { bit: 1 << 2, label: 'HypeSquad Events', icon: Sparkles, color: '#f7b21a' },
  { bit: 1 << 3, label: 'Bug Hunter (Level 1)', icon: Bug, color: '#6ee79a' },
  { bit: 1 << 6, label: 'HypeSquad Bravery', icon: Home, color: '#9c84ef' },
  { bit: 1 << 7, label: 'HypeSquad Brilliance', icon: Home, color: '#f47b68' },
  { bit: 1 << 8, label: 'HypeSquad Balance', icon: Home, color: '#45ddc0' },
  { bit: 1 << 9, label: 'Early Supporter', icon: Clock, color: '#ff73fa' },
  { bit: 1 << 10, label: 'Team User', icon: Users2, color: '#a0a4ab' },
  { bit: 1 << 14, label: 'Bug Hunter (Level 2)', icon: Bug, color: '#6ee79a' },
  { bit: 1 << 17, label: 'Early Verified Bot Developer', icon: Code2, color: '#5865f2' },
  { bit: 1 << 18, label: 'Discord Certified Moderator', icon: Gavel, color: '#5865f2' },
  { bit: 1 << 22, label: 'Active Developer', icon: Zap, color: '#22d3ee' },
]

export interface DiscordBadge {
  label: string
  icon: LucideIcon
  color: string
}

/** Decodes a `public_flags` bitfield into the list of Discord profile badges it represents. */
export function decodeDiscordFlags(publicFlags: number | null | undefined): DiscordBadge[] {
  if (!publicFlags) return []
  return DISCORD_FLAGS.filter((f) => (publicFlags & f.bit) === f.bit)
}

const PREMIUM_LABEL: Record<number, string> = {
  1: 'Nitro Classic',
  2: 'Nitro',
  3: 'Nitro Basic',
}

/** Returns a Nitro badge for the given `premium_type`, or null if the user has no Nitro subscription. */
export function nitroBadge(premiumType: number | null | undefined): DiscordBadge | null {
  if (!premiumType || !PREMIUM_LABEL[premiumType]) return null
  return { label: PREMIUM_LABEL[premiumType], icon: Gift, color: '#ff73fa' }
}
