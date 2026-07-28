import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Palette, Layout, Columns, Minimize2, Type, ToggleLeft, Square,
  Sliders, MousePointer, Image, Save, Eye, Crown, Star,
  Play, Layers, Snowflake, CloudRain, Grid3X3,
  Sparkles, Gift,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import {
  Profile, ProfileStyle, FONT_OPTIONS, mergeStyle, LayoutTemplate, IconStyle,
  ClickEffect, CardBorderStyle,
} from '@/types'
import { THEME_PRESETS, getThemePreset } from '@/lib/themes'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'
import { DECORATIONS } from '@/lib/decorations'

type BackgroundType = Profile['background_type']
type UsernameStyle = Profile['username_style']
type CursorStyle = Profile['cursor_style']
type EntranceAnimation = Profile['entrance_animation']

const BACKGROUND_TYPES: { value: BackgroundType; label: string; icon: typeof Image }[] = [
  { value: 'solid', label: 'Solid', icon: Square },
  { value: 'gradient', label: 'Gradient', icon: Layers },
  { value: 'video', label: 'Video', icon: Play },
  { value: 'particles', label: 'Particles', icon: Sparkles },
  { value: 'stars', label: 'Stars', icon: Star },
  { value: 'snow', label: 'Snow', icon: Snowflake },
  { value: 'rain', label: 'Rain', icon: CloudRain },
  { value: 'mesh', label: 'Mesh', icon: Grid3X3 },
  { value: 'starfield', label: 'Starfield', icon: Sparkles },
]

const LAYOUT_OPTIONS: { value: LayoutTemplate; label: string; icon: typeof Layout }[] = [
  { value: 'card', label: 'Card', icon: Layout },
  { value: 'split', label: 'Split', icon: Columns },
  { value: 'minimal', label: 'Minimal', icon: Minimize2 },
]

const ICON_STYLE_OPTIONS: { value: IconStyle; label: string }[] = [
  { value: 'tile', label: 'Tile' },
  { value: 'outline', label: 'Outline' },
  { value: 'filled', label: 'Filled' },
  { value: 'glass', label: 'Glass' },
  { value: 'neon', label: 'Neon' },
]

const CLICK_EFFECTS: { value: ClickEffect; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'confetti', label: 'Confetti' },
  { value: 'sparkles', label: 'Sparkles' },
  { value: 'fireworks', label: 'Fireworks' },
  { value: 'rain', label: 'Rain' },
]

const CARD_BORDER_STYLES: { value: CardBorderStyle; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'glow', label: 'Glow' },
  { value: 'gradient', label: 'Gradient' },
]

const USERNAME_STYLES: { value: UsernameStyle; label: string }[] = [
  { value: 'plain', label: 'Plain' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'glow', label: 'Glow' },
  { value: 'rainbow', label: 'Rainbow' },
  { value: 'glitch', label: 'Glitch' },
]

const CURSOR_STYLES: { value: CursorStyle; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'trail', label: 'Trail' },
  { value: 'glow', label: 'Glow' },
  { value: 'custom', label: 'Custom' },
]

const ENTRANCE_ANIMATIONS: { value: EntranceAnimation; label: string }[] = [
  { value: 'fade', label: 'Fade' },
  { value: 'slide', label: 'Slide' },
  { value: 'scale', label: 'Scale' },
  { value: 'blur', label: 'Blur' },
]

const TOGGLES: { key: keyof ProfileStyle['toggles']; label: string }[] = [
  { key: 'audio_visualizer', label: 'Audio Visualizer' },
  { key: 'volume_control', label: 'Volume Control' },
  { key: 'guestbook', label: 'Guestbook' },
  { key: 'depth_parallax', label: 'Depth Parallax' },
  { key: 'discord_presence', label: 'Discord Presence' },
  { key: 'live_visitor_count', label: 'Live Visitor Count' },
  { key: 'entrance_sound', label: 'Entrance Sound' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'animation_title', label: 'Animation Title' },
  { key: 'description_wave', label: 'Description Wave' },
]

const COLOR_LABELS: Record<keyof ProfileStyle['colors'], string> = {
  description: 'Description',
  display_name: 'Display Name',
  card: 'Card Background',
  icon: 'Icon',
  audio_control: 'Audio Control',
  background: 'Background',
  background_effect: 'Background Effect',
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-purple-600' : 'bg-white/10'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-white/70 w-28 shrink-0">{label}</span>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-16 rounded border border-white/10 bg-transparent cursor-pointer"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white font-mono"
      />
    </div>
  )
}

export default function Appearance() {
  const { profile, isPro, refreshProfile } = useAuth()
  const [style, setStyle] = useState<ProfileStyle>(mergeStyle())
  const [backgroundType, setBackgroundType] = useState<BackgroundType>('solid')
  const [backgroundValue, setBackgroundValue] = useState('')
  const [usernameStyle, setUsernameStyle] = useState<UsernameStyle>('plain')
  const [cursorStyle, setCursorStyle] = useState<CursorStyle>('default')
  const [entranceAnimation, setEntranceAnimation] = useState<EntranceAnimation>('fade')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!profile) return
    const merged = mergeStyle(profile.style)
    setStyle(merged)
    setBackgroundType(profile.background_type || 'solid')
    setBackgroundValue(profile.background_value || '')
    setUsernameStyle(profile.username_style || 'plain')
    setCursorStyle(profile.cursor_style || 'default')
    setEntranceAnimation(profile.entrance_animation || 'fade')
  }, [profile])

  function applyPreset(presetId: string) {
    const preset = getThemePreset(presetId)
    if (!preset) return
    if (preset.isPro && !isPro) return
    setStyle((prev) => ({
      ...prev,
      ...preset.style,
      colors: { ...prev.colors, ...preset.style.colors },
      card: { ...prev.card, ...preset.style.card },
      fonts: { ...prev.fonts, ...preset.style.fonts },
      card_border: { ...prev.card_border, ...preset.style.card_border },
    }))
  }

  async function handleSave() {
    if (!profile) return
    setSaving(true)
    const { error } = await supabase.from('profiles').update({
      style,
      background_type: backgroundType,
      background_value: backgroundValue || null,
      username_style: usernameStyle,
      cursor_style: cursorStyle,
      entrance_animation: entranceAnimation,
    } satisfies Partial<Profile>).eq('id', profile.id)
    setSaving(false)
    if (error) {
      console.error('Failed to save appearance', error)
      return
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    refreshProfile()
  }

  function updateColors(field: keyof ProfileStyle['colors'], value: string) {
    setStyle((prev) => ({ ...prev, colors: { ...prev.colors, [field]: value } }))
  }

  function updateToggle(key: keyof ProfileStyle['toggles'], value: boolean) {
    setStyle((prev) => ({ ...prev, toggles: { ...prev.toggles, [key]: value } }))
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Appearance</h1>
          <p className="text-white/50 mt-1">Customize how your profile looks</p>
        </div>
        <AnimatedButton onClick={handleSave} disabled={saving} variant="primary">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
        </AnimatedButton>
      </div>

      {/* Live Preview */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Eye className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Live Preview</h2>
        </div>
        <div
          className="relative rounded-xl overflow-hidden min-h-[200px]"
          style={{ background: style.colors.background }}
        >
          <div
            className="p-6"
            style={{
              backgroundColor: style.colors.card,
              opacity: style.card.opacity / 100,
              backdropFilter: `blur(${style.card.blur}px)`,
            }}
          >
            <p style={{ color: style.colors.display_name, fontFamily: style.fonts.username }} className="text-xl font-bold">
              {profile.display_name || profile.username}
            </p>
            <p style={{ color: style.colors.description, fontFamily: style.fonts.bio }} className="text-sm mt-2">
              {profile.bio || 'Your bio goes here...'}
            </p>
            <div className="flex gap-3 mt-4">
              {['♡', '☆', '✦'].map((s) => (
                <span
                  key={s}
                  style={{ color: style.colors.icon }}
                  className="text-lg"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Theme Presets */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Theme Presets</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3">
          {THEME_PRESETS.map((preset) => {
            const locked = preset.isPro && !isPro
            return (
              <motion.button
                key={preset.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { if (!locked) applyPreset(preset.id) }}
                className={`relative rounded-xl overflow-hidden border-2 transition-all p-3 text-left ${
                  locked ? 'border-white/5 opacity-50 cursor-not-allowed' : 'border-white/10 hover:border-purple-500/50 cursor-pointer'
                }`}
                style={{ background: preset.style.colors.background }}
              >
                {locked && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                    <Crown className="w-5 h-5 text-yellow-400" />
                  </div>
                )}
                <div
                  className="rounded-lg p-2 mb-2"
                  style={{
                    backgroundColor: preset.style.colors.card,
                    opacity: preset.style.card.opacity / 100,
                  }}
                >
                  <p className="text-xs font-bold truncate" style={{ color: preset.style.colors.display_name }}>
                    Aa
                  </p>
                  <div className="flex gap-1 mt-1">
                    <span className="w-3 h-3 rounded-full" style={{ background: preset.style.colors.icon }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: preset.style.colors.audio_control }} />
                  </div>
                </div>
                <p className="text-xs font-medium text-white truncate">{preset.name}</p>
                {preset.isPro && (
                  <div className="flex items-center gap-1 mt-1">
                    <Crown className="w-3 h-3 text-yellow-400" />
                    <span className="text-[10px] text-yellow-400 font-medium">Pro</span>
                  </div>
                )}
              </motion.button>
            )
          })}
        </div>
      </GlassCard>

      {/* Background Type */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Image className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Background</h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-4">
          {BACKGROUND_TYPES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setBackgroundType(value)}
              className={`flex flex-col items-center gap-1.5 rounded-xl p-3 border transition-all ${
                backgroundType === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
        <div>
          <label className="text-sm text-white/70 block mb-1.5">
            {backgroundType === 'gradient' ? 'Gradient CSS' : backgroundType === 'video' ? 'Video URL' : 'Color / Value'}
          </label>
          <input
            type="text"
            value={backgroundValue}
            onChange={(e) => setBackgroundValue(e.target.value)}
            placeholder={
              backgroundType === 'gradient'
                ? 'linear-gradient(135deg, #000, #purple)'
                : backgroundType === 'video'
                  ? 'https://example.com/video.mp4'
                  : '#000000'
            }
            className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder-white/30"
          />
        </div>
      </GlassCard>

      {/* Colors */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Colors</h2>
        </div>
        <div className="space-y-3">
          {(Object.keys(COLOR_LABELS) as (keyof ProfileStyle['colors'])[]).map((key) => (
            <ColorPicker
              key={key}
              label={COLOR_LABELS[key]}
              value={style.colors[key]}
              onChange={(v) => updateColors(key, v)}
            />
          ))}
        </div>
      </GlassCard>

      {/* Layout */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Layout className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Layout Template</h2>
        </div>
        <div className="flex gap-3">
          {LAYOUT_OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setStyle((prev) => ({ ...prev, layout: value }))}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 border transition-all ${
                style.layout === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Fonts */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Type className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Fonts</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-white/70 block mb-1.5">Username Font</label>
            <select
              value={style.fonts.username}
              onChange={(e) => setStyle((prev) => ({ ...prev, fonts: { ...prev.fonts, username: e.target.value } }))}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-white/70 block mb-1.5">Bio Font</label>
            <select
              value={style.fonts.bio}
              onChange={(e) => setStyle((prev) => ({ ...prev, fonts: { ...prev.fonts, bio: e.target.value } }))}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Toggles */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <ToggleLeft className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Features</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TOGGLES.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between rounded-lg border border-white/10 px-4 py-3">
              <span className="text-sm text-white/80">{label}</span>
              <Toggle checked={style.toggles[key]} onChange={(v) => updateToggle(key, v)} />
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Card Border */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Square className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Card Border</h2>
        </div>
        <div className="flex gap-3 mb-4">
          {CARD_BORDER_STYLES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStyle((prev) => ({ ...prev, card_border: { ...prev.card_border, style: value } }))}
              className={`rounded-xl px-4 py-2 border text-sm transition-all ${
                style.card_border.style === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {style.card_border.style !== 'none' && (
          <div className="flex gap-4">
            <ColorPicker label="Color 1" value={style.card_border.color1} onChange={(v) => setStyle((prev) => ({ ...prev, card_border: { ...prev.card_border, color1: v } }))} />
            <ColorPicker label="Color 2" value={style.card_border.color2} onChange={(v) => setStyle((prev) => ({ ...prev, card_border: { ...prev.card_border, color2: v } }))} />
          </div>
        )}
      </GlassCard>

      {/* Card Opacity & Blur */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Card Style</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-sm text-white/70 block mb-1.5">
              Opacity: {style.card.opacity}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={style.card.opacity}
              onChange={(e) => setStyle((prev) => ({ ...prev, card: { ...prev.card, opacity: Number(e.target.value) } }))}
              className="w-full accent-purple-500"
            />
          </div>
          <div>
            <label className="text-sm text-white/70 block mb-1.5">
              Blur: {style.card.blur}px
            </label>
            <input
              type="range"
              min={0}
              max={50}
              value={style.card.blur}
              onChange={(e) => setStyle((prev) => ({ ...prev, card: { ...prev.card, blur: Number(e.target.value) } }))}
              className="w-full accent-purple-500"
            />
          </div>
        </div>
      </GlassCard>

      {/* Icon Style */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Gift className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Icon Style</h2>
        </div>
        <div className="flex gap-3 flex-wrap">
          {ICON_STYLE_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStyle((prev) => ({ ...prev, icon_style: value }))}
              className={`rounded-xl px-5 py-2.5 border text-sm font-medium transition-all ${
                style.icon_style === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Click Effect */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <MousePointer className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Click Effect</h2>
        </div>
        <div className="flex gap-3 flex-wrap">
          {CLICK_EFFECTS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStyle((prev) => ({ ...prev, click_effect: value }))}
              className={`rounded-xl px-5 py-2.5 border text-sm font-medium transition-all ${
                style.click_effect === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Decoration */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Avatar Decoration</h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {DECORATIONS.map((dec) => {
            const locked = dec.pro && !isPro
            return (
              <motion.button
                key={dec.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (locked) return
                  setStyle((prev) => ({
                    ...prev,
                    decoration: { ...prev.decoration, id: dec.id },
                  }))
                }}
                className={`relative flex flex-col items-center gap-1.5 rounded-xl p-3 border transition-all ${
                  locked
                    ? 'border-white/5 opacity-50 cursor-not-allowed'
                    : style.decoration.id === dec.id
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-white/10 hover:border-white/20'
                }`}
              >
                {locked && <Crown className="w-4 h-4 text-yellow-400 absolute top-2 right-2" />}
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 text-xs">
                  {dec.label.charAt(0)}
                </div>
                <span className="text-[11px] text-white/80 text-center leading-tight">{dec.label}</span>
              </motion.button>
            )
          })}
        </div>
        <div className="mt-4">
          <label className="text-sm text-white/70 block mb-1.5">Hue Rotation</label>
          <input
            type="range"
            min={0}
            max={360}
            value={style.decoration.hue_rotation}
            onChange={(e) => setStyle((prev) => ({ ...prev, decoration: { ...prev.decoration, hue_rotation: Number(e.target.value) } }))}
            className="w-full accent-purple-500"
          />
          <span className="text-xs text-white/50">{style.decoration.hue_rotation}°</span>
        </div>
      </GlassCard>

      {/* Username Style */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Type className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Username Style</h2>
        </div>
        <div className="flex gap-3 flex-wrap">
          {USERNAME_STYLES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setUsernameStyle(value)}
              className={`rounded-xl px-5 py-2.5 border text-sm font-medium transition-all ${
                usernameStyle === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Cursor Style */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <MousePointer className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Cursor Style</h2>
        </div>
        <div className="flex gap-3 flex-wrap">
          {CURSOR_STYLES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setCursorStyle(value)}
              className={`rounded-xl px-5 py-2.5 border text-sm font-medium transition-all ${
                cursorStyle === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {cursorStyle === 'custom' && (
          <div className="mt-4">
            <label className="text-sm text-white/70 block mb-1.5">Custom Cursor URL</label>
            <input
              type="text"
              value={profile.custom_cursor_url || ''}
              onChange={async (e) => {
                await supabase.from('profiles').update({ custom_cursor_url: e.target.value || null }).eq('id', profile.id)
                refreshProfile()
              }}
              placeholder="https://example.com/cursor.png"
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder-white/30"
            />
          </div>
        )}
      </GlassCard>

      {/* Entrance Animation */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Play className="w-4 h-4 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Entrance Animation</h2>
        </div>
        <div className="flex gap-3 flex-wrap">
          {ENTRANCE_ANIMATIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setEntranceAnimation(value)}
              className={`rounded-xl px-5 py-2.5 border text-sm font-medium transition-all ${
                entranceAnimation === value
                  ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                  : 'border-white/10 text-white/60 hover:border-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Save Footer */}
      <div className="flex justify-end pt-4 border-t border-white/10">
        <AnimatedButton onClick={handleSave} disabled={saving} variant="primary" className="px-8">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
        </AnimatedButton>
      </div>
    </div>
  )
}
