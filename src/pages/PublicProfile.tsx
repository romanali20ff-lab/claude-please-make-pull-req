import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import ProfilePreviewCard from '@/components/dashboard/ProfilePreviewCard'
import LiveVisitorCount from '@/components/effects/LiveVisitorCount'
import MusicPlayer from '@/components/dashboard/MusicPlayer'
import SpotifyCard from '@/components/social/SpotifyCard'
import type { Profile, SocialLink, Badge } from '@/types'

export default function PublicProfile() {
  const { username } = useParams<{ username: string }>()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [links, setLinks] = useState<SocialLink[]>([])
  const [badges, setBadges] = useState<Badge[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!username) { setError(true); setLoading(false); return }
    setLoading(true); setError(false)

    async function load() {
      const { data: p, error: pe } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .maybeSingle()

      if (pe || !p) { setError(true); setLoading(false); return }

      setProfile(p)

      const { data: sl } = await supabase
        .from('social_links')
        .select('*')
        .eq('profile_id', p.id)
        .order('position')
      setLinks(sl ?? [])

      const { data: pb } = await supabase
        .from('profile_badges')
        .select('badges(*)')
        .eq('profile_id', p.id)
      setBadges((pb ?? []).map((r: any) => r.badges).filter(Boolean))

      setLoading(false)
    }
    load()
  }, [username])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-black gap-4 px-6">
        <h1 className="text-2xl font-display font-semibold text-white">Profile not found</h1>
        <p className="text-white/50 text-sm">@{username} doesn't exist yet.</p>
        <Link to="/" className="text-sm text-accent-violet hover:underline">Claim it →</Link>
      </div>
    )
  }

  const hasMusic = Boolean(profile.music_url)
  const hasSpotify = Boolean(profile.style?.spotify?.enabled)

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <LiveVisitorCount profileId={profile.id} />
        <ProfilePreviewCard profile={profile} links={links} badges={badges} live />

        {hasMusic && (
          <MusicPlayer
            url={profile.music_url!}
            title={profile.music_title || undefined}
            accentColor={profile.accent_color}
            showVolume
            visualizer
          />
        )}

        {hasSpotify && (
          <SpotifyCard
            track={profile.style!.spotify!.track || ''}
            artist={profile.style!.spotify!.artist || ''}
            albumArt={profile.style!.spotify!.album_art || ''}
            url={profile.style!.spotify!.url || ''}
            accentColor={profile.accent_color}
          />
        )}
      </div>
    </div>
  )
}
