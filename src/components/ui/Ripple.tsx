import { useState, ReactNode, MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from '@/lib/clsx'

interface RippleWave {
  id: number
  x: number
  y: number
  size: number
}

/**
 * Wraps children in a relatively-positioned, overflow-hidden container and
 * spawns an expanding ripple circle at the click point. Purely visual —
 * drop it around any clickable element (buttons, cards, nav items).
 */
export default function Ripple({ children, className, color = 'rgba(255,255,255,0.35)' }: { children: ReactNode; className?: string; color?: string }) {
  const [waves, setWaves] = useState<RippleWave[]>([])

  function handleClick(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height) * 2
    const wave: RippleWave = {
      id: Date.now(),
      x: e.clientX - rect.left - size / 2,
      y: e.clientY - rect.top - size / 2,
      size,
    }
    setWaves((w) => [...w, wave])
    setTimeout(() => setWaves((w) => w.filter((r) => r.id !== wave.id)), 650)
  }

  return (
    <div onMouseDown={handleClick} className={clsx('relative overflow-hidden', className)}>
      {children}
      <AnimatePresence>
        {waves.map((w) => (
          <motion.span
            key={w.id}
            className="pointer-events-none absolute rounded-full"
            style={{ left: w.x, top: w.y, width: w.size, height: w.size, background: color }}
            initial={{ opacity: 0.5, scale: 0 }}
            animate={{ opacity: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
