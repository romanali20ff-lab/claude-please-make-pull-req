import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { DiscordLogo } from '@/lib/brandIcons'

interface InviteData {
  guildName: string
  iconUrl: string | null
  online: number | null
  members: number | null
  inviteUrl: string
}

/** Pulls an invite code out of a discord.gg/xxx, discord.com/invite/xxx, or raw code. */
function extractInviteCode(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  const match = trimmed.match(/(?:discord\.gg\/|discord\.com\/invite\/)([a-zA-Z0-9-]+)/)
  if (match) return match[1]
  // If they just pasted a bare code with no slashes/spaces, use it as-is.
  if (/^[a-zA-Z0-9-]+$/.test(trimmed)) return trimmed
  return null
}

function formatCount(n: number) {
  return n.toLocaleString()
}

/**
 * Renders a live "join our Discord" card: server icon, name, online/member
 * counts pulled from Discord's public invite API, and a Join button. Falls
 * back to a plain join button if the invite can't be resolved.
 */
export default function DiscordServerWidget({ inviteUrl }: { inviteUrl: string | null | undefined }) {
  const [data, setData] = useState<InviteData | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setData(null)
    setFailed(false)
    const code = inviteUrl ? extractInviteCode(inviteUrl) : null
    if (!code) return

    let cancelled = false
    fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`)
      .then((res) => {
        if (!res.ok) throw new Error('invite lookup failed')
        return res.json()
      })
      .then((json) => {
        if (cancelled) return
        setData({
          guildName: json.guild?.name ?? 'Discord Server',
          iconUrl: json.guild?.icon
            ? `https://cdn.discordapp.com/icons/${json.guild.id}/${json.guild.icon}.png?size=128`
            : null,
          online: typeof json.approximate_presence_count === 'number' ? json.approximate_presence_count : null,
          members: typeof json.approximate_member_count === 'number' ? json.approximate_member_count : null,
          inviteUrl: `https://discord.gg/${code}`,
        })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
    }
  }, [inviteUrl])

  if (!inviteUrl) return null

  const code = extractInviteCode(inviteUrl)
  if (!code) return null

  const joinHref = data?.inviteUrl ?? `https://discord.gg/${code}`

  return (
    <motion.a
      href={joinHref}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      whileHover={{ y: -2 }}
      className="glass rounded-2xl p-4 mt-4 flex items-center gap-3 group"
      style={{ borderColor: '#5865f240' }}
    >
      {data?.iconUrl ? (
        <img src={data.iconUrl} alt="" className="h-11 w-11 rounded-2xl shrink-0" />
      ) : (
        <div className="h-11 w-11 rounded-2xl bg-[#5865F2]/15 flex items-center justify-center shrink-0">
          <DiscordLogo className="h-5 w-5 text-[#5865F2]" />
        </div>
      )}

      <div className="min-w-0 flex-1 text-left">
        <p className="text-sm font-medium truncate">{data?.guildName ?? (failed ? 'Join our Discord' : 'Loading server…')}</p>
        {data && (data.online !== null || data.members !== null) ? (
          <div className="flex items-center gap-3 mt-0.5 text-[11px] text-white/40">
            {data.online !== null && (
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {formatCount(data.online)} Online
              </span>
            )}
            {data.members !== null && (
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                {formatCount(data.members)} Members
              </span>
            )}
          </div>
        ) : (
          <p className="text-[11px] text-white/30 mt-0.5">Discord server</p>
        )}
      </div>

      <span
        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium shrink-0 transition-colors"
        style={{ backgroundColor: '#5865F2', color: '#fff' }}
      >
        Join <ExternalLink className="h-3 w-3" />
      </span>
    </motion.a>
  )
}
