import { useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Loader2, User, Music2, MessageCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/contexts/NotificationContext'
import { supabase } from '@/lib/supabase'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'
import FileUpload from '@/components/dashboard/FileUpload'

const inputClass =
  'w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:ring-2 focus:ring-accent-violet/50 transition-shadow'
const labelClass = 'text-xs font-medium text-white/50 mb-1.5 block'

export default function EditProfile() {
  const { user, profile, isPro, refreshProfile } = useAuth()
  const { addNotification } = useNotifications()

  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? null)
  const [bannerUrl, setBannerUrl] = useState(profile?.banner_url ?? null)
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [pronouns, setPronouns] = useState(profile?.pronouns ?? '')
  const [location, setLocation] = useState(profile?.location ?? '')
  const [website, setWebsite] = useState(profile?.website ?? '')
  const [discordInvite, setDiscordInvite] = useState(profile?.discord_invite_url ?? '')
  const [musicTitle, setMusicTitle] = useState(profile?.music_title ?? '')
  const [musicUrl, setMusicUrl] = useState(profile?.music_url ?? null)
  const [musicLyrics, setMusicLyrics] = useState(profile?.music_lyrics ?? '')
  const [saving, setSaving] = useState(false)

  if (!user || !profile) return null

  async function handleSave() {
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({
        avatar_url: avatarUrl,
        banner_url: bannerUrl,
        display_name: displayName.trim() || null,
        bio: bio.trim() || null,
        pronouns: pronouns.trim() || null,
        location: location.trim() || null,
        website: website.trim() || null,
        discord_invite_url: discordInvite.trim() || null,
        music_title: musicTitle.trim() || null,
        music_url: musicUrl,
        music_lyrics: musicLyrics.trim() || null,
      })
      .eq('id', user!.id)

    if (error) {
      addNotification('Failed to save profile.', 'error')
    } else {
      addNotification('Profile saved.', 'success')
      await refreshProfile()
    }
    setSaving(false)
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-2">
        <User className="h-5 w-5 text-accent-violet" />
        <h1 className="font-display text-2xl font-semibold">Edit profile</h1>
      </div>
      <p className="text-white/40 text-sm mt-1">
        This is what visitors see on <span className="text-white/60">yourpage.lol/{profile.username}</span>.
      </p>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-6">
        <GlassCard className="p-6" hoverLift={false}>
          <h2 className="text-sm font-medium text-white/70 mb-4">Avatar & banner</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <FileUpload
              label="Avatar"
              value={avatarUrl}
              onChange={setAvatarUrl}
              bucket="avatars"
              pathPrefix={user.id}
              accept="image"
              shape="circle"
              restrictAnimatedToPro
              isPro={isPro}
            />
            <FileUpload
              label="Banner"
              value={bannerUrl}
              onChange={setBannerUrl}
              bucket="banners"
              pathPrefix={user.id}
              accept="image+video"
              shape="banner"
              restrictAnimatedToPro
              isPro={isPro}
            />
          </div>
        </GlassCard>

        <GlassCard className="p-6" hoverLift={false}>
          <h2 className="text-sm font-medium text-white/70 mb-4">About</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Display name</label>
              <input
                className={inputClass}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={32}
                placeholder="wowie"
              />
            </div>
            <div>
              <label className={labelClass}>Pronouns</label>
              <input
                className={inputClass}
                value={pronouns}
                onChange={(e) => setPronouns(e.target.value)}
                maxLength={20}
                placeholder="they/them"
              />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input
                className={inputClass}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={40}
                placeholder="Rawalpindi, PK"
              />
            </div>
            <div>
              <label className={labelClass}>Website</label>
              <input
                className={inputClass}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                maxLength={100}
                placeholder="https://"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className={labelClass}>Bio</label>
            <textarea
              className={`${inputClass} min-h-[90px] resize-none`}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={280}
              placeholder="nothing"
            />
            <p className="text-right text-[11px] text-white/25 mt-1">{bio.length}/280</p>
          </div>
        </GlassCard>

        <GlassCard className="p-6" hoverLift={false}>
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="h-4 w-4 text-[#5865F2]" />
            <h2 className="text-sm font-medium text-white/70">Discord</h2>
          </div>
          <label className={labelClass}>Your community's invite link</label>
          <input
            className={inputClass}
            value={discordInvite}
            onChange={(e) => setDiscordInvite(e.target.value)}
            placeholder="https://discord.gg/yourserver"
          />
          <p className="text-xs text-white/30 mt-2">
            Shown as a "Join" card on your public profile, like the About section on your page. For your own
            connected Discord account (avatar, badges, status), head to{' '}
            <a href="/dashboard/connected" className="text-accent-cyan hover:underline">
              Connected Accounts
            </a>
            .
          </p>
        </GlassCard>

        <GlassCard className="p-6" hoverLift={false}>
          <div className="flex items-center gap-2 mb-4">
            <Music2 className="h-4 w-4 text-accent-cyan" />
            <h2 className="text-sm font-medium text-white/70">Profile music</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Track title</label>
              <input
                className={inputClass}
                value={musicTitle}
                onChange={(e) => setMusicTitle(e.target.value)}
                maxLength={60}
                placeholder="505"
              />
            </div>
            <FileUpload
              label="Audio file"
              value={musicUrl}
              onChange={setMusicUrl}
              bucket="music"
              pathPrefix={user.id}
              accept="audio"
              shape="audio"
              maxSizeMb={15}
            />
          </div>
          <div className="mt-4">
            <label className={labelClass}>Lyrics (optional, shown scrolling under the player)</label>
            <textarea
              className={`${inputClass} min-h-[80px] resize-none`}
              value={musicLyrics}
              onChange={(e) => setMusicLyrics(e.target.value)}
              placeholder={"I'm going back to 505\nIf it's a 7 hours flight"}
            />
          </div>
        </GlassCard>

        <div className="flex justify-end">
          <AnimatedButton onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save changes
          </AnimatedButton>
        </div>
      </motion.div>
    </div>
  )
}
