import { useCallback, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { ClickEffect } from '@/types'

interface Particle {
  id: number
  x: number
  y: number
  dx: number
  dy: number
  rotate: number
  color: string
  shape: 'square' | 'circle' | 'star'
}

const CONFETTI_COLORS = ['#8b5cf6', '#f472b6', '#facc15', '#4ade80', '#22d3ee', '#f97316']
const FIREWORK_COLORS = ['#f97316', '#facc15', '#f472b6', '#22d3ee', '#a855f7', '#ffffff']

function StarSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" width="10" height="10" fill={color}>
      <path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7-6.3-3.9-6.3 3.9 1.7-7L2 9.5l7.1-.6z" />
    </svg>
  )
}

/**
 * Wraps children and spawns a small burst of particles at the click point.
 * Purely decorative — `effect="none"` renders children untouched.
 */
export default function ClickEffects({ effect, children }: { effect: ClickEffect; children: ReactNode }) {
  const [particles, setParticles] = useState<Particle[]>([])
  const nextId = useRef(0)

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (effect === 'none') return
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const count = effect === 'confetti' || effect === 'fireworks' ? 16 : effect === 'rain' ? 12 : 10
      const burst: Particle[] = Array.from({ length: count }).map(() => {
        if (effect === 'rain') {
          // Rain particles fall straight down from just above the click,
          // rather than bursting outward radially like the others.
          return {
            id: nextId.current++,
            x: x + (Math.random() * 60 - 30),
            y: y - 20,
            dx: Math.random() * 6 - 3,
            dy: 70 + Math.random() * 40,
            rotate: 0,
            color: '#7dd3fc',
            shape: 'square' as const,
          }
        }
        const angle = Math.random() * Math.PI * 2
        const distance = effect === 'fireworks' ? 60 + Math.random() * 90 : 40 + Math.random() * 60
        return {
          id: nextId.current++,
          x,
          y,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance - (effect === 'fireworks' ? 10 : 20),
          rotate: Math.random() * 360,
          color:
            effect === 'confetti'
              ? CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]
              : effect === 'fireworks'
              ? FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]
              : '#ffffff',
          shape: effect === 'confetti' ? (Math.random() > 0.5 ? 'square' : 'circle') : effect === 'fireworks' ? 'circle' : 'star',
        }
      })
      setParticles((p) => [...p, ...burst])
      const ids = new Set(burst.map((b) => b.id))
      setTimeout(() => setParticles((p) => p.filter((particle) => !ids.has(particle.id))), 900)
    },
    [effect]
  )

  return (
    <div className="relative" onClick={handleClick}>
      {children}
      {effect !== 'none' && (
        <div className="pointer-events-none absolute inset-0 overflow-visible z-30">
          <AnimatePresence>
            {particles.map((p) => (
              <motion.div
                key={p.id}
                className="absolute"
                style={{ left: p.x, top: p.y }}
                initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                animate={{ opacity: 0, x: p.dx, y: p.dy, scale: effect === 'rain' ? 1 : 0.6, rotate: p.rotate }}
                exit={{ opacity: 0 }}
                transition={{ duration: effect === 'rain' ? 0.6 : 0.8, ease: effect === 'rain' ? 'easeIn' : 'easeOut' }}
              >
                {p.shape === 'star' ? (
                  <StarSvg color={p.color} />
                ) : p.shape === 'circle' ? (
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color, boxShadow: effect === 'fireworks' ? `0 0 6px 1px ${p.color}` : undefined }} />
                ) : (
                  <div className={effect === 'rain' ? 'w-0.5 h-3 rounded-full' : 'h-2 w-2'} style={{ backgroundColor: p.color }} />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
