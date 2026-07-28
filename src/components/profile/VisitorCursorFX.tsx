import { useEffect, useRef } from 'react'
import type { Profile } from '@/types'

interface Props {
  style: Profile['cursor_style']
  customUrl?: string | null
  accentColor?: string
}

/**
 * Applies the profile owner's chosen cursor style ("glow", "trail", or a
 * "custom" uploaded image) while a visitor is on their public profile page.
 * This is separate from the global <CursorFX /> in App.tsx, which is a
 * fixed app-shell effect used everywhere (dashboard, marketing pages, etc.)
 * — this one is scoped to a single public profile and driven by that
 * profile's own settings.
 */
export default function VisitorCursorFX({ style, customUrl, accentColor = '#8b5cf6' }: Props) {
  const glowRef = useRef<HTMLDivElement>(null)
  const trailCanvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (style === 'default') return
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isTouch || prefersReduced) return

    if (style === 'custom' && customUrl) {
      const prev = document.body.style.cursor
      document.body.style.cursor = `url("${customUrl}") 4 4, auto`
      return () => {
        document.body.style.cursor = prev
      }
    }

    if (style === 'glow') {
      const glow = glowRef.current
      if (!glow) return
      let x = window.innerWidth / 2
      let y = window.innerHeight / 2
      let gx = x
      let gy = y
      function handleMove(e: PointerEvent) {
        x = e.clientX
        y = e.clientY
      }
      window.addEventListener('pointermove', handleMove, { passive: true })
      let rafId: number
      function tick() {
        gx += (x - gx) * 0.2
        gy += (y - gy) * 0.2
        if (glow) glow.style.transform = `translate3d(${gx - 9}px, ${gy - 9}px, 0)`
        rafId = requestAnimationFrame(tick)
      }
      rafId = requestAnimationFrame(tick)
      const prevCursor = document.body.style.cursor
      document.body.style.cursor = 'none'
      return () => {
        window.removeEventListener('pointermove', handleMove)
        cancelAnimationFrame(rafId)
        document.body.style.cursor = prevCursor
      }
    }

    if (style === 'trail') {
      const canvas = trailCanvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return
      function resize() {
        canvas!.width = window.innerWidth
        canvas!.height = window.innerHeight
      }
      resize()
      window.addEventListener('resize', resize)
      type Particle = { x: number; y: number; life: number }
      const particles: Particle[] = []
      function handleMove(e: PointerEvent) {
        particles.push({ x: e.clientX, y: e.clientY, life: 1 })
        if (particles.length > 40) particles.shift()
      }
      window.addEventListener('pointermove', handleMove, { passive: true })
      let rafId: number
      const rgb = hexToRgb(accentColor)
      function tick() {
        ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]
          p.life -= 0.045
          if (p.life <= 0) {
            particles.splice(i, 1)
            continue
          }
          ctx!.beginPath()
          ctx!.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2)
          ctx!.fillStyle = `rgba(${rgb}, ${p.life * 0.5})`
          ctx!.fill()
        }
        rafId = requestAnimationFrame(tick)
      }
      rafId = requestAnimationFrame(tick)
      return () => {
        window.removeEventListener('resize', resize)
        window.removeEventListener('pointermove', handleMove)
        cancelAnimationFrame(rafId)
      }
    }
  }, [style, customUrl, accentColor])

  if (style === 'default' || (style === 'custom' && !customUrl)) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] hidden md:block" aria-hidden="true">
      {style === 'glow' && (
        <div
          ref={glowRef}
          className="absolute h-[18px] w-[18px] rounded-full will-change-transform"
          style={{ background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)`, filter: 'blur(1px)' }}
        />
      )}
      {style === 'trail' && <canvas ref={trailCanvasRef} className="absolute inset-0" />}
    </div>
  )
}

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '')
  const bigint = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16)
  if (Number.isNaN(bigint)) return '139,92,246'
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `${r},${g},${b}`
}
