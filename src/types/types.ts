export type Plan = 'free' | 'pro'

export type LayoutTemplate = 'card' | 'split' | 'minimal'
export type IconStyle = 'tile' | 'outline' | 'filled' | 'glass' | 'neon'
export type ClickEffect = 'none' | 'confetti' | 'sparkles' | 'fireworks' | 'rain'
export type CardBorderStyle = 'none' | 'glow' | 'gradient'

export interface ProfileStyle {
  colors: {
    description: string
    display_name: string
    card: string
    icon: string
    audio_control: string
    background: string
    background_effect: string
  }
  card: { opacity: number; blur: number }
  name_effect: 'name' | 'row' | 'column' | 'icon'
  toggles: {
    animation_title: boolean
    volume_control: boolean
    description_wave: boolean
    /** Draw animated bars synced to profile music via the Web Audio API. */
    audio_visualizer: boolean
    /** Show the visitor guestbook / comments section under the profile. */
    guestbook: boolean
    /** Avatar and content pop forward in layered 3D depth as the card tilts. */
    depth_parallax: boolean
    /** Show a live Discord presence card (status dot + activity) via Lanyard. */
    discord_presence: boolean
    /** Show a live "X people viewing" counter powered by Supabase Realtime presence. */
    live_visitor_count: boolean
    /** Play a short chime (synthesized, no audio file needed) when a visitor lands on the page. */
    entrance_sound: boolean
    /** Show the photo gallery / carousel below the profile card. */
    gallery: boolean
  }
  decoration: { id: string | null; hue_rotation: number }
  /** Overall card layout template. */
  layout: LayoutTemplate
  /** Font family for username & bio text. Values are CSS font-family strings. */
  fonts: { username: string; bio: string }
  /** Animated glow / gradient border wrapped around the profile card. */
  card_border: { style: CardBorderStyle; color1: string; color2: string }
  /** Effect spawned under the cursor when a visitor clicks/taps the card. */
  click_effect: ClickEffect
  /** Visual style applied to social link icons. */
  icon_style: IconStyle
  /** Manually-set "currently doing" presence line shown under the bio. */
  presence: { enabled: boolean; text: string }
  /** Mutual paired/"couple" profile — only renders once both sides link each other. */
  couple: { enabled: boolean; partner_username: string }
  /** Manually-entered "now playing" card styled like Spotify (title/artist/art/link + animated bars). */
  spotify: { enabled: boolean; track: string; artist: string; album_art: string; url: string }
}

export const FONT_OPTIONS: { value: string; label: string }[] = [
  { value: 'Inter, sans-serif', label: 'Inter (default)' },
  { value: "'Poppins', sans-serif", label: 'Poppins' },
  { value: "'Playfair Display', serif", label: 'Playfair Display' },
  { value: "'Space Mono', monospace", label: 'Space Mono' },
  { value: "'Bebas Neue', sans-serif", label: 'Bebas Neue' },
  { value: "'Comfortaa', sans-serif", label: 'Comfortaa' },
  { value: "'Dancing Script', cursive", label: 'Dancing Script' },
]

export const DEFAULT_PROFILE_STYLE: ProfileStyle = {
  colors: {
    description: '#b3b3b3',
    display_name: '#ffffff',
    card: '#1a1a1a',
    icon: '#ffffff',
    audio_control: '#ffffff',
    background: '#000000',
    background_effect: '#ffffff',
  },
  card: { opacity: 60, blur: 25 },
  name_effect: 'name',
  toggles: {
    animation_title: false,
    volume_control: false,
    description_wave: false,
    audio_visualizer: false,
    guestbook: false,
    depth_parallax: false,
    discord_presence: false,
    live_visitor_count: false,
    entrance_sound: false,
    gallery: false,
  },
  decoration: { id: null, hue_rotation: 0 },
  layout: 'card',
  fonts: { username: 'Inter, sans-serif', bio: 'Inter, sans-serif' },
  card_border: { style: 'none', color1: '#8b5cf6', color2: '#22d3ee' },
  click_effect: 'none',
  icon_style: 'tile',
  presence: { enabled: false, text: '' },
  couple: { enabled: false, partner_username: '' },
  spotify: { enabled: false, track: '', artist: '', album_art: '', url: '' },
}

/**
 * Deep-merges a possibly-partial/stale ProfileStyle (e.g. a row saved before
 * new fields existed) on top of the defaults, so every reader can safely
 * assume every key is present without optional-chaining everywhere.
 */
export function mergeStyle(style?: Partial<ProfileStyle> | null): ProfileStyle {
  const s = (style ?? {}) as Partial<ProfileStyle>
  return {
    colors: { ...DEFAULT_PROFILE_STYLE.colors, ...s.colors },
    card: { ...DEFAULT_PROFILE_STYLE.card, ...s.card },
    name_effect: s.name_effect ?? DEFAULT_PROFILE_STYLE.name_effect,
    toggles: { ...DEFAULT_PROFILE_STYLE.toggles, ...s.toggles },
    decoration: { ...DEFAULT_PROFILE_STYLE.decoration, ...s.decoration },
    layout: s.layout ?? DEFAULT_PROFILE_STYLE.layout,
    fonts: { ...DEFAULT_PROFILE_STYLE.fonts, ...s.fonts },
    card_border: { ...DEFAULT_PROFILE_STYLE.card_border, ...s.card_border },
    click_effect: s.click_effect ?? DEFAULT_PROFILE_STYLE.click_effect,
    icon_style: s.icon_style ?? DEFAULT_PROFILE_STYLE.icon_style,
    presence: { ...DEFAULT_PROFILE_STYLE.presence, ...s.presence },
    couple: { ...DEFAULT_PROFILE_STYLE.couple, ...s.couple },
    spotify: { ...DEFAULT_PROFILE_STYLE.spotify, ...s.spotify },
  }
}

export interface Profile {
  id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  banner_url: string | null
  background_type: 'solid' | 'gradient' | 'video' | 'particles' | 'stars' | 'snow' | 'rain' | 'mesh' | 'starfield'
  background_value: string | null
  accent_color: string
  theme: 'dark' | 'light' | 'system'
  username_style: 'plain' | 'gradient' | 'glow' | 'rainbow' | 'glitch'
  cursor_style: 'default' | 'trail' | 'glow' | 'custom'
  custom_cursor_url: string | null
  music_url: string | null
  music_title: string | null
  music_lyrics: string | null
  discord_invite_url: string | null
  pronouns: string | null
  location: string | null
  website: string | null
  entrance_animation: 'fade' | 'slide' | 'scale' | 'blur'
  plan: Plan
  view_count: number
  is_private: boolean
  is_admin: boolean
  is_featured: boolean
  is_suspended: boolean
  created_at: string
  style: ProfileStyle
  /** Connected custom domain, e.g. "alex.com" (no protocol/path). Null if none set. */
  custom_domain: string | null
  /** True once DNS has been verified to point at this deployment. */
  custom_domain_verified: boolean
  /** Auto-generated short code used in referral links: yourpage.lol?ref=CODE */
  referral_code: string | null
  /** Pro-only raw CSS injected in a scoped <style> tag on the public profile. */
  custom_css: string | null
  /** False until the user has been through the first-run onboarding wizard. */
  onboarding_completed: boolean
}

export interface SocialLink {
  id: string
  profile_id: string
  platform: string
  url: string
  label: string | null
  position: number
}

export interface ConnectedDiscord {
  profile_id: string
  discord_id: string
  username: string
  global_name: string | null
  avatar_url: string | null
  banner_url: string | null
  accent_color: string | null
  discord_bio: string | null
  public_flags: number
  premium_type: number
  connected_at: string
}

export interface Badge {
  id: string
  slug: string
  label: string
  icon: string
}

export interface ProfileBadge {
  profile_id: string
  badge_id: string
}

export interface ProfileFriend {
  id: string
  profile_id: string
  friend_username: string
  position: number
}

export interface GuestbookEntry {
  id: string
  profile_id: string
  name: string
  message: string
  created_at: string
}

export interface GalleryImage {
  id: string
  profile_id: string
  image_url: string
  position: number
}

export interface ReferralLeaderboardEntry {
  username: string
  display_name: string | null
  avatar_url: string | null
  referral_count: number
}

export interface AnalyticsSummary {
  total_views: number
  unique_visitors: number
  total_clicks: number
  top_countries: { country: string; count: number }[]
  top_referrers: { referrer: string; count: number }[]
  devices: { device: string; count: number }[]
  browsers: { browser: string; count: number }[]
  views_by_day: { date: string; views: number }[]
}
