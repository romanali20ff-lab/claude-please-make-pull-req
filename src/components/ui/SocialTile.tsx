import { motion } from 'framer-motion'
import SocialIcon, { BRAND_COLOR } from '@/components/SocialIcon'
import clsx from '@/lib/clsx'
import type { IconStyle } from '@/types'

interface SocialTileProps {
  platform: string
  href?: string
  title?: string
  size?: 'sm' | 'md'
  className?: string
  /** From profile.style.icon_style */
  iconStyle?: IconStyle
}

/**
 * Social link icon, rendered in one of five visual styles (profile.style.icon_style):
 * - tile: flat dark rounded-square tile, brand glow on hover (original look)
 * - outline: transparent with just a colored ring
 * - filled: solid brand-color background, white glyph
 * - glass: frosted glass circle with soft blur
 * - neon: dark circle with a persistent colored glow + border
 */
export default function SocialTile({ platform, href, title, size = 'md', className, iconStyle = 'tile' }: SocialTileProps) {
  const color = BRAND_COLOR[platform.toLowerCase()] ?? '#8b5cf6'
  const dim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'
  const iconDim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'

  const shapeCls =
    iconStyle === 'outline'
      ? 'rounded-full border-2 bg-transparent'
      : iconStyle === 'filled'
      ? 'rounded-lg'
      : iconStyle === 'glass'
      ? 'rounded-full backdrop-blur-md bg-white/10 border border-white/20'
      : iconStyle === 'neon'
      ? 'rounded-full border bg-black/40'
      : 'rounded-lg border border-white/10 bg-white/[0.06]'

  const content = (
    <motion.div
      whileHover={{ y: -2, scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={clsx(
        'group relative flex items-center justify-center text-white/85 transition-colors duration-200 hover:text-white',
        dim,
        shapeCls,
        className
      )}
      style={{
        ['--tile-glow' as string]: color,
        borderColor: iconStyle === 'outline' || iconStyle === 'neon' ? color : undefined,
        backgroundColor: iconStyle === 'filled' ? color : undefined,
        boxShadow: iconStyle === 'neon' ? `0 0 12px -1px ${color}aa, inset 0 0 8px -3px ${color}80` : undefined,
      }}
    >
      {(iconStyle === 'tile' || iconStyle === 'glass') && (
        <span
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{ boxShadow: `0 0 16px -2px ${color}90, inset 0 0 10px -4px ${color}70` }}
        />
      )}
      <SocialIcon
        platform={platform}
        className={clsx(
          'relative',
          iconStyle === 'filled' ? 'text-white' : 'drop-shadow-[0_0_3px_rgba(255,255,255,0.35)]',
          iconDim
        )}
      />
    </motion.div>
  )

  if (!href) return content

  return (
    <a href={href} target="_blank" rel="noreferrer" title={title ?? platform} className="inline-block">
      {content}
    </a>
  )
}
