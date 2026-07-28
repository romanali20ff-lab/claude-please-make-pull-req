import { Twitter, Instagram, Youtube, Twitch, Github, Globe } from 'lucide-react'
import { DiscordLogo, TikTokLogo, SteamLogo, MailLogo, SpotifyLogo } from '@/lib/brandIcons'
import type { ComponentType, SVGProps } from 'react'

const ICON_MAP: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  twitter: Twitter,
  x: Twitter,
  instagram: Instagram,
  youtube: Youtube,
  twitch: Twitch,
  github: Github,
  discord: DiscordLogo,
  tiktok: TikTokLogo,
  steam: SteamLogo,
  email: MailLogo,
  mail: MailLogo,
  spotify: SpotifyLogo,
  website: Globe,
}

/** Brand color per platform — used for the glow/tint on <SocialTile>. */
export const BRAND_COLOR: Record<string, string> = {
  twitter: '#1d9bf0',
  x: '#ffffff',
  instagram: '#e1306c',
  youtube: '#ff0000',
  twitch: '#9146ff',
  github: '#ffffff',
  discord: '#5865f2',
  tiktok: '#25f4ee',
  steam: '#66c0f4',
  email: '#f472b6',
  mail: '#f472b6',
  spotify: '#1db954',
  website: '#8b5cf6',
}

export default function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  const Icon = ICON_MAP[platform.toLowerCase()] || Globe
  return <Icon className={className} />
}
