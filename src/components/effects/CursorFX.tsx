import { useEffect, useRef } from 'react'

/**
 * Global cursor experience for the app shell (not the same as the per-visitor
 * `cursor_style` setting on public profile pages). Renders three layers:
 *  - a large soft "spotlight" that follows the pointer (radial mask on a fixed div)
 *  - a small glow dot that follows tightly, with spring lag
 *  - a fading particle trail
 * Pointer-events are disabled on all layers so it never blocks clicks.
 * Automatically disables itself on touch devices and when the user prefers
 * reduced motion.
 */
export default function CursorFX() {
  const spotlightRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const trailCanvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isTouch || prefersReduced) return

    const spotlight = spotlightRef.current
    const glow = glowRef.current
    const canvas = trailCanvasRef.current
    if (!spotlight || !glow || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    function resize() {
      canvas!.width = window.innerWidth
      canvas!.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    let mouseX = window.innerWidth / 2
    let mouseY = window.innerHeight / 2
    let glowX = mouseX
    let glowY = mouseY

    type Particle = { x: number; y: number; life: number }
    const particles: Particle[] = []

    function handleMove(e: PointerEvent) {
      mouseX = e.clientX
      mouseY = e.clientY
      spotlight!.style.setProperty('--x', `${mouseX}px`)
      spotlight!.style.setProperty('--y', `${mouseY}px`)
      particles.push({ x: mouseX, y: mouseY, life: 1 })
      if (particles.length > 40) particles.shift()
    }
    window.addEventListener('pointermove', handleMove, { passive: true })

    let rafId: number
    function tick() {
      // Spring the glow dot toward the real cursor for a light lag/trail feel.
      glowX += (mouseX - glowX) * 0.18
      glowY += (mouseY - glowY) * 0.18
      glow!.style.transform = `translate3d(${glowX - 10}px, ${glowY - 10}px, 0)`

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
        ctx!.fillStyle = `rgba(139,92,246,${p.life * 0.35})`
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
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] hidden md:block" aria-hidden="true">
      <div
        ref={spotlightRef}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(600px circle at var(--x, 50%) var(--y, 50%), rgba(139,92,246,0.08), transparent 40%)',
        }}
      />
      <canvas ref={trailCanvasRef} className="absolute inset-0" />
      <div
        ref={glowRef}
        className="absolute h-5 w-5 rounded-full will-change-transform"
        style={{
          background: 'radial-gradient(circle, rgba(34,211,238,0.9) 0%, rgba(139,92,246,0.4) 60%, transparent 70%)',
          filter: 'blur(1px)',
        }}
      />
    </div>
  )
}
