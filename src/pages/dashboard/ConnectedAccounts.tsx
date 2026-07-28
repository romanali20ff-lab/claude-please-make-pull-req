import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Github, Mail, Gamepad2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'

interface DiscordData {
  discord_id: string
  username: string
  global_name: string | null
  avatar_url: string | null
}

export default function ConnectedAccounts() {
  const { user, profile, signInWithGoogle, signInWithGitHub } = useAuth()
  const [discord, setDiscord] = useState<DiscordData | null>(null)
  const [loadingDiscord, setLoadingDiscord] = useState(true)
  const [disconnecting, setDisconnecting] = useState(false)

  useEffect(() => {
    async function fetchDiscord() {
      if (!user) {
        setLoadingDiscord(false)
        return
      }
      const { data } = await supabase
        .from('connected_discord')
        .select('discord_id, username, global_name, avatar_url')
        .eq('profile_id', user.id)
        .maybeSingle()
      if (data) setDiscord(data as unknown as DiscordData)
      setLoadingDiscord(false)
    }
    fetchDiscord()
  }, [user])

  function connectDiscord() {
    const clientId = import.meta.env.VITE_DISCORD_CLIENT_ID
    if (!clientId) {
      console.error('Missing VITE_DISCORD_CLIENT_ID')
      return
    }
    const redirectUri = `${window.location.origin}/oauth/discord/callback`
    const state = crypto.randomUUID()
    sessionStorage.setItem('yourpage_discord_oauth_state', state)
    const url = new URL('https://discord.com/api/oauth2/authorize')
    url.searchParams.set('client_id', clientId)
    url.searchParams.set('redirect_uri', redirectUri)
    url.searchParams.set('response_type', 'code')
    url.searchParams.set('scope', 'identify')
    url.searchParams.set('state', state)
    window.location.href = url.toString()
  }

  async function disconnectDiscord() {
    if (!user) return
    setDisconnecting(true)
    const { error } = await supabase
      .from('connected_discord')
      .delete()
      .eq('profile_id', user.id)
    if (error) {
      console.error('Failed to disconnect Discord', error)
    } else {
      setDiscord(null)
    }
    setDisconnecting(false)
  }

  const hasGoogle = user?.identities?.some((i) => i.provider === 'google') ?? false
  const hasGitHub = user?.identities?.some((i) => i.provider === 'github') ?? false

  const sectionHeading = 'text-lg font-semibold text-white mb-4'

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Connected Accounts</h1>
        <p className="text-white/50 mt-1">Link your social accounts to your profile.</p>
      </div>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Gamepad2 className="h-5 w-5 text-indigo-400" />
          <h2 className={sectionHeading}>Discord</h2>
        </div>
        {loadingDiscord ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
            <div className="h-4 w-32 bg-white/10 rounded animate-pulse" />
          </div>
        ) : discord ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {discord.avatar_url ? (
                <img
                  src={discord.avatar_url}
                  alt={discord.username}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                  <Gamepad2 className="h-5 w-5 text-indigo-400" />
                </div>
              )}
              <div>
                <p className="text-sm text-white font-medium">
                  {discord.global_name || discord.username}
                </p>
                <p className="text-xs text-white/40">@{discord.username}</p>
              </div>
              <span className="text-xs text-green-400 bg-green-400/10 px-3 py-1 rounded-full ml-2">
                Connected
              </span>
            </div>
            <AnimatedButton
              variant="ghost"
              onClick={disconnectDiscord}
              disabled={disconnecting}
              className="text-red-400 hover:text-red-300 text-xs"
            >
              {disconnecting ? 'Disconnecting...' : 'Disconnect'}
            </AnimatedButton>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white font-medium">Discord</p>
              <p className="text-sm text-white/40">Not connected</p>
            </div>
            <AnimatedButton variant="secondary" onClick={connectDiscord} className="text-xs px-4 py-2">
              Connect Discord
            </AnimatedButton>
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Mail className="h-5 w-5 text-blue-400" />
          <h2 className={sectionHeading}>Google</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white font-medium">Google Account</p>
            <p className="text-sm text-white/40">
              {hasGoogle ? 'Connected' : 'Not connected'}
            </p>
          </div>
          <motion.div whileTap={{ scale: 0.95 }}>
            {hasGoogle ? (
              <span className="text-xs text-green-400 bg-green-400/10 px-3 py-1.5 rounded-full">
                Connected
              </span>
            ) : (
              <AnimatedButton variant="secondary" onClick={signInWithGoogle} className="text-xs px-4 py-2">
                Connect
              </AnimatedButton>
            )}
          </motion.div>
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Github className="h-5 w-5 text-white" />
          <h2 className={sectionHeading}>GitHub</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white font-medium">GitHub Account</p>
            <p className="text-sm text-white/40">
              {hasGitHub ? 'Connected' : 'Not connected'}
            </p>
          </div>
          <motion.div whileTap={{ scale: 0.95 }}>
            {hasGitHub ? (
              <span className="text-xs text-green-400 bg-green-400/10 px-3 py-1.5 rounded-full">
                Connected
              </span>
            ) : (
              <AnimatedButton variant="secondary" onClick={signInWithGitHub} className="text-xs px-4 py-2">
                Connect
              </AnimatedButton>
            )}
          </motion.div>
        </div>
      </GlassCard>
    </div>
  )
}
