import { motion, HTMLMotionProps } from 'framer-motion'
import { ReactNode } from 'react'
import clsx from '@/lib/clsx'

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode
  strong?: boolean
  glow?: boolean
  hoverLift?: boolean
  className?: string
}

export default function GlassCard({
  children,
  strong = false,
  glow = false,
  hoverLift = true,
  className,
  ...rest
}: GlassCardProps) {
  return (
    <motion.div
      className={clsx(
        strong ? 'glass-strong' : 'glass',
        'rounded-2xl',
        glow && 'shadow-glow',
        className
      )}
      whileHover={hoverLift ? { y: -4, transition: { duration: 0.25 } } : undefined}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
