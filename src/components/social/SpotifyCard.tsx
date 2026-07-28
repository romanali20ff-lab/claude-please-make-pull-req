import { motion } from 'framer-motion'
import { Music4 } from 'lucide-react'

interface SpotifyCardProps {
  track: string
  artist: string
  albumArt: string
  url: string
  accentColor?: string
}

/**
 * Renders a Spotify-style "now playing" card. Track info is entered
 * manually on the Appearance page rather than pulled live from a Spotify
 * account — that would need a full OAuth app + token refresh flow — but the
 * card looks and animates like a live player (bouncing equalizer bars) so
 * it reads the same as the guns.lol-style widgets it's modeled on.
 */
export default function SpotifyCard({ track, artist, albumArt, url, accentColor = '#1DB954' }: SpotifyCardProps) {
  if (!track.trim()) return null

  const Wrapper = url.trim() ? 'a' : 'div'
  const wrapperProps = url.trim() ? { href: url, target: '_blank', rel: 'noreferrer' } : {}

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass rounded-2xl p-3 mt-4"
    >
      <Wrapper {...(wrapperProps as any)} className="flex items-center gap-3 group">
        <div className="relative h-12 w-12 shrink-0 rounded-lg overflow-hidden bg-white/10">
          {albumArt ? (
            <img src={albumArt} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <Music4 className="h-5 w-5 text-white/30" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="text-sm font-medium truncate group-hover:underline">{track}</p>
          <p className="text-xs text-white/40 truncate">{artist || 'Unknown artist'}</p>
        </div>
        <div className="flex items-end gap-0.5 h-4 shrink-0" aria-hidden>
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-0.5 rounded-full"
              style={{ backgroundColor: accentColor }}
              animate={{ height: ['30%', '100%', '45%', '80%', '30%'] }}
              transition={{ duration: 1 + i * 0.15, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
      </Wrapper>
    </motion.div>
  )
}
