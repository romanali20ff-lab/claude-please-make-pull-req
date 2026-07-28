import { motion } from 'framer-motion'
import { MapPin, Link as LinkIcon, Crown } from 'lucide-react'
import type { Profile, SocialLink } from '@/types'
import { mergeStyle } from '@/types'
import clsx from '@/lib/clsx'
import AnimatedBackground from '@/components/AnimatedBackground'
import SocialTile from '@/components/ui/SocialTile'
import BadgeRow from '@/components/ui/BadgeRow'
import TiltCard from '@/components/motion/TiltCard'
import TypewriterBio from '@/components/ui/TypewriterBio'
import ClickEffects from '@/components/ui/ClickEffects'
import DepthLayer from '@/components/motion/DepthLayer'
import { getDecoration } from '@/lib/decorations'
import type { Badge } from '@/types'

interface Props {
  profile: Partial<Profile> & Pick<Profile, 'username'>
  links?: SocialLink[]
  badges?: Badge[]
  live?: boolean
  /** Disable the 3D hover tilt, e.g. inside a tight editor panel. */
  tilt?: boolean
}

function usernameClass(style?: Profile['username_style']) {
  switch (style) {
    case 'gradient':
      return 'text-gradient'
    case 'glow':
      return 'text-white drop-shadow-[0_0_12px_rgba(139,92,246,0.8)]'
    case 'rainbow':
      return 'bg-[linear-gradient(90deg,#f472b6,#facc15,#4ade80,#22d3ee,#8b5cf6)] bg-clip-text text-transparent bg-[length:200%_auto] animate-[float_4s_linear_infinite]'
    case 'glitch':
      return 'text-white animate-glitch'
    default:
      return 'text-white'
  }
}

/** True if the URL looks like a video file, so banners can render <video> instead of <img>. */
function isVideoUrl(url: string) {
  return /\.(mp4|webm)(\?|$)/i.test(url)
}

export default function ProfilePreviewCard({ profile, links = [], badges = [], live = false, tilt = true }: Props) {
  const style = mergeStyle(profile.style)
  const decoration = getDecoration(style.decoration.id)

  const Wrapper = tilt ? TiltCard : 'div'
  const wrapperProps = tilt
    ? { strength: style.toggles.depth_parallax ? 14 : 8, glare: true, className: 'rounded-3xl' }
    : { className: 'rounded-3xl' }

  const borderStyle: React.CSSProperties = {}
  let borderClassName = ''
  if (style.card_border.style === 'glow') {
    borderClassName = 'ring-2 animate-pulse'
    borderStyle.boxShadow = `0 0 24px 2px ${style.card_border.color1}90, 0 0 0 2px ${style.card_border.color1}`
    ;(borderStyle as any)['--tw-ring-color'] = style.card_border.color1
  } else if (style.card_border.style === 'gradient') {
    borderClassName = 'p-[2px] bg-[length:300%_300%] animate-[float_6s_linear_infinite]'
    borderStyle.backgroundImage = `linear-gradient(120deg, ${style.card_border.color1}, ${style.card_border.color2}, ${style.card_border.color1})`
  }

  const avatarInner = (
    <motion.div
      initial={live ? { opacity: 0, y: 12 } : undefined}
      animate={live ? { opacity: 1, y: 0 } : undefined}
      className="relative h-24 w-24 shrink-0"
      style={{ filter: style.decoration.hue_rotation ? `hue-rotate(${style.decoration.hue_rotation}deg)` : undefined }}
    >
      <div className="h-24 w-24 rounded-full border-4 border-white/10 overflow-hidden bg-white/10 shadow-glow">
        {profile.avatar_url ? (
          <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-2xl font-display">
            {(profile.display_name || profile.username || '?').slice(0, 1).toUpperCase()}
          </div>
        )}
      </div>
      {decoration.render(profile.accent_color ?? '#8b5cf6')}
    </motion.div>
  )

  const avatarNode =
    style.toggles.depth_parallax && tilt ? (
      <DepthLayer depth={45}>{avatarInner}</DepthLayer>
    ) : (
      avatarInner
    )

  const nameBlock = (
    <>
      <div className="mt-4 flex items-center gap-2 flex-wrap justify-center">
        <h2
          className={clsx('font-display text-xl font-semibold', usernameClass(profile.username_style))}
          style={{
            fontFamily: style.fonts.username,
            ...(style.colors.display_name && profile.username_style === 'plain' ? { color: style.colors.display_name } : {}),
          }}
        >
          {profile.display_name || profile.username}
        </h2>
        <BadgeRow badges={badges} />
      </div>
      <p className="text-sm text-white/40">@{profile.username}</p>
      {profile.pronouns && <p className="text-xs text-white/30 mt-0.5">{profile.pronouns}</p>}
      {style.presence.enabled && style.presence.text.trim() && (
        <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
          </span>
          <span className="text-[11px] text-white/60">{style.presence.text}</span>
        </div>
      )}
    </>
  )

  const bioBlock = (
    <>
      {profile.bio && style.toggles.animation_title && (
        <TypewriterBio
          text={profile.bio}
          className={clsx('mt-3 text-sm max-w-xs', style.toggles.description_wave && 'animate-[float_3s_ease-in-out_infinite]')}
          style={{ color: style.colors.description, fontFamily: style.fonts.bio }}
        />
      )}
      {profile.bio && !style.toggles.animation_title && (
        <p
          className={clsx('mt-3 text-sm max-w-xs', style.toggles.description_wave && 'animate-[float_3s_ease-in-out_infinite]')}
          style={{ color: style.colors.description, fontFamily: style.fonts.bio }}
        >
          {profile.bio}
        </p>
      )}
      <div className="flex items-center gap-3 mt-3 text-xs text-white/30">
        {profile.location && (
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{profile.location}</span>
        )}
        {profile.website && (
          <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white/60">
            <LinkIcon className="h-3 w-3" />Website
          </a>
        )}
      </div>
    </>
  )

  const linksBlock =
    links.length > 0 ? (
      <div className="flex flex-wrap justify-center gap-3 mt-6">
        {links.map((l) => (
          <SocialTile key={l.id} platform={l.platform} href={l.url} title={l.label ?? l.platform} iconStyle={style.icon_style} />
        ))}
      </div>
    ) : (
      <p className="mt-6 text-xs text-white/20">No links added yet</p>
    )

  const bannerNode = profile.banner_url ? (
    <div className="absolute inset-x-0 top-0 h-24 overflow-hidden">
      {isVideoUrl(profile.banner_url) ? (
        <video src={profile.banner_url} className="h-full w-full object-cover" autoPlay muted loop playsInline />
      ) : (
        <img src={profile.banner_url} alt="" className="h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/60" />
    </div>
  ) : null

  const cardInner =
    style.layout === 'minimal' ? (
      <div className="relative px-4 py-8 flex flex-col items-center text-center">
        {profile.plan === 'pro' && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-aura-gradient rounded-full px-2.5 py-1 text-[10px] font-medium">
            <Crown className="h-3 w-3" /> PRO
          </div>
        )}
        {avatarNode}
        {nameBlock}
        {bioBlock}
        {linksBlock}
      </div>
    ) : style.layout === 'split' ? (
      <div className="relative px-6 pt-8 pb-8">
        {profile.plan === 'pro' && (
          <div className="absolute top-4 right-4 flex items-center gap-1 bg-aura-gradient rounded-full px-2.5 py-1 text-[10px] font-medium">
            <Crown className="h-3 w-3" /> PRO
          </div>
        )}
        <div className="flex items-start gap-4">
          {avatarNode}
          <div className="flex-1 min-w-0 text-left mt-1">
            <h2
              className={clsx('font-display text-lg font-semibold', usernameClass(profile.username_style))}
              style={{
                fontFamily: style.fonts.username,
                ...(style.colors.display_name && profile.username_style === 'plain' ? { color: style.colors.display_name } : {}),
              }}
            >
              {profile.display_name || profile.username}
            </h2>
            <p className="text-sm text-white/40">@{profile.username}</p>
            <div className="mt-1"><BadgeRow badges={badges} /></div>
          </div>
        </div>
        <div className="text-center mt-2">{style.presence.enabled && style.presence.text.trim() && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
            </span>
            <span className="text-[11px] text-white/60">{style.presence.text}</span>
          </div>
        )}</div>
        <div className="text-center">{bioBlock}</div>
        {linksBlock}
      </div>
    ) : (
      <div className={clsx('relative px-6 pb-8 flex flex-col items-center text-center', bannerNode ? 'pt-16' : 'pt-10')}>
        {profile.plan === 'pro' && (
          <div className="absolute top-4 right-4 flex items-center gap-1 bg-aura-gradient rounded-full px-2.5 py-1 text-[10px] font-medium">
            <Crown className="h-3 w-3" /> PRO
          </div>
        )}
        {avatarNode}
        {nameBlock}
        {bioBlock}
        {linksBlock}
      </div>
    )

  const cardBody = (
    <div
      className={clsx('relative rounded-3xl overflow-hidden glass-strong', borderClassName)}
      style={{
        backgroundColor: style.layout === 'minimal' ? 'transparent' : style.colors.card,
        backdropFilter: style.layout === 'minimal' ? undefined : `blur(${style.card.blur}px)`,
        ...(style.card_border.style === 'glow' ? borderStyle : {}),
      }}
    >
      {style.layout !== 'minimal' && (
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: style.colors.card, opacity: style.card.opacity / 100 }} />
      )}
      {bannerNode}
      <AnimatedBackground
        type={profile.background_type ?? 'gradient'}
        value={profile.background_value ?? profile.accent_color ?? '#8b5cf6'}
      >
        {cardInner}
      </AnimatedBackground>
    </div>
  )

  const withBorder =
    style.card_border.style === 'gradient' ? (
      <div className="rounded-3xl" style={borderStyle}>
        {cardBody}
      </div>
    ) : (
      cardBody
    )

  return (
    <Wrapper {...(wrapperProps as any)}>
      <ClickEffects effect={style.click_effect}>{withBorder}</ClickEffects>
    </Wrapper>
  )
}
