import { motion, useMotionValue, useSpring, useTransform, MotionValue } from 'framer-motion'
import { createContext, ReactNode, useContext } from 'react'
import clsx from '@/lib/clsx'

interface TiltCardProps {
  children: ReactNode
  className?: string
  /** Max tilt in degrees. */
  strength?: number
  glare?: boolean
}

interface TiltContextValue {
  x: MotionValue<number>
  y: MotionValue<number>
}

const TiltContext = createContext<TiltContextValue | null>(null)

/** Read the card's live 0–1 pointer position, for elements that want to layer themselves in fake 3D depth (see DepthLayer). Returns null outside a TiltCard. */
export function useTilt() {
  return useContext(TiltContext)
}

/**
 * Wraps children in a card that tilts in 3D toward the cursor, with an
 * optional glare sweep. Pure framer-motion springs — no extra deps.
 */
export default function TiltCard({ children, className, strength = 10, glare = true }: TiltCardProps) {
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)

  const springConfig = { stiffness: 200, damping: 20, mass: 0.4 }
  const rotateX = useSpring(useTransform(y, [0, 1], [strength, -strength]), springConfig)
  const rotateY = useSpring(useTransform(x, [0, 1], [-strength, strength]), springConfig)
  const glareX = useSpring(useTransform(x, [0, 1], [0, 100]), springConfig)
  const glareY = useSpring(useTransform(y, [0, 1], [0, 100]), springConfig)
  const glareBg = useTransform([glareX, glareY], ([gx, gy]: number[]) =>
    `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.16), transparent 55%)`
  )

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width)
    y.set((e.clientY - rect.top) / rect.height)
  }

  function handleLeave() {
    x.set(0.5)
    y.set(0.5)
  }

  return (
    <TiltContext.Provider value={{ x, y }}>
      <motion.div
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformPerspective: 800 }}
        className={clsx('relative [transform-style:preserve-3d]', className)}
      >
        {children}
        {glare && (
          <motion.div
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 hover:opacity-100 transition-opacity duration-300"
            style={{ background: glareBg }}
          />
        )}
      </motion.div>
    </TiltContext.Provider>
  )
}
