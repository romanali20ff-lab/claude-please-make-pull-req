import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import type { ReactNode } from 'react'
import { useTilt } from './TiltCard'

interface DepthLayerProps {
  children: ReactNode
  /** How far this layer pops toward the viewer, in px. Higher = closer/faster. */
  depth?: number
  className?: string
}

/**
 * Use inside a <TiltCard>. Translates its children forward on the Z axis and
 * shifts them slightly opposite the cursor, so they visually separate from
 * the card surface as it tilts — a lightweight parallax-depth effect with no
 * extra libraries. Falls back to a static depth pop (no parallax motion) if
 * used outside a TiltCard.
 */
export default function DepthLayer({ children, depth = 30, className }: DepthLayerProps) {
  const tilt = useTilt()
  // Fallback motion values so the hook chain below is always valid, even
  // when there's no enclosing TiltCard to drive real pointer position.
  const fallbackX = useMotionValue(0.5)
  const fallbackY = useMotionValue(0.5)
  const x = tilt?.x ?? fallbackX
  const y = tilt?.y ?? fallbackY

  const springConfig = { stiffness: 200, damping: 20, mass: 0.4 }
  const shiftX = useSpring(useTransform(y, [0, 1], [depth * 0.4, -depth * 0.4]), springConfig)
  const shiftY = useSpring(useTransform(x, [0, 1], [-depth * 0.4, depth * 0.4]), springConfig)

  return (
    <motion.div className={className} style={{ transform: `translateZ(${depth}px)`, x: shiftX, y: shiftY }}>
      {children}
    </motion.div>
  )
}
