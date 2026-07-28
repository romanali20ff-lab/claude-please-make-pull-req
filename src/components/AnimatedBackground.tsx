import { ReactNode, useEffect, useRef } from 'react'
import type { Profile } from '@/types'

interface Props {
  type: Profile['background_type']
  value: string | null
  children: ReactNode
}

/**
 * Renders a background layer behind `children`. Particle-style backgrounds
 * (particles / snow / rain / stars) are drawn on a lightweight <canvas> loop;
 * gradient/solid/video are pure CSS/HTML so they cost nothing when idle.
 */
export default function AnimatedBackground({ type, value, children }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!['particles', 'snow', 'rain', 'stars', 'starfield'].includes(type)) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = canvas.offsetWidth)
    let height = (canvas.height = canvas.offsetHeight)

    if (type === 'starfield') {
      // Three parallax layers (far/mid/near) with independent drift speed +
      // size, plus the occasional shooting star, for a more futuristic
      // depth-of-field look than the flat 'stars' option.
      const layers = [
        { count: 50, speed: 0.05, r: [0.4, 0.9], alpha: 0.35 },
        { count: 35, speed: 0.12, r: [0.7, 1.4], alpha: 0.55 },
        { count: 20, speed: 0.22, r: [1.1, 2], alpha: 0.85 },
      ]
      const stars = layers.flatMap((layer) =>
        Array.from({ length: layer.count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: layer.r[0] + Math.random() * (layer.r[1] - layer.r[0]),
          speed: layer.speed,
          alpha: layer.alpha,
          twinkle: Math.random() * Math.PI * 2,
        }))
      )
      let shootingStar: { x: number; y: number; vx: number; vy: number; life: number } | null = null
      let raf = 0
      function draw() {
        if (!ctx) return
        ctx.clearRect(0, 0, width, height)
        for (const s of stars) {
          s.twinkle += 0.015
          ctx.globalAlpha = s.alpha * (0.6 + Math.sin(s.twinkle) * 0.4)
          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
          ctx.fill()
          s.x -= s.speed
          if (s.x < 0) s.x = width
        }
        if (!shootingStar && Math.random() < 0.006) {
          shootingStar = { x: Math.random() * width * 0.6, y: Math.random() * height * 0.3, vx: 6, vy: 3, life: 1 }
        }
        if (shootingStar) {
          ctx.globalAlpha = shootingStar.life
          const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, shootingStar.x - 40, shootingStar.y - 20)
          grad.addColorStop(0, '#ffffff')
          grad.addColorStop(1, 'transparent')
          ctx.strokeStyle = grad
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(shootingStar.x, shootingStar.y)
          ctx.lineTo(shootingStar.x - 40, shootingStar.y - 20)
          ctx.stroke()
          shootingStar.x += shootingStar.vx
          shootingStar.y += shootingStar.vy
          shootingStar.life -= 0.02
          if (shootingStar.life <= 0 || shootingStar.x > width || shootingStar.y > height) shootingStar = null
        }
        ctx.globalAlpha = 1
        raf = requestAnimationFrame(draw)
      }
      draw()
      function handleResize() {
        if (!canvas) return
        width = canvas.width = canvas.offsetWidth
        height = canvas.height = canvas.offsetHeight
      }
      window.addEventListener('resize', handleResize)
      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('resize', handleResize)
      }
    }

    const count = type === 'stars' ? 80 : 60
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: type === 'rain' ? 1 : Math.random() * 2 + 0.5,
      speed: type === 'rain' ? Math.random() * 6 + 6 : Math.random() * 0.6 + 0.2,
      drift: Math.random() * 0.6 - 0.3,
      twinkle: Math.random() * Math.PI * 2,
    }))

    let raf = 0
    function draw() {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(255,255,255,0.8)'

      for (const p of particles) {
        if (type === 'stars') {
          p.twinkle += 0.02
          ctx.globalAlpha = 0.4 + Math.sin(p.twinkle) * 0.4
        } else {
          ctx.globalAlpha = 0.5
        }

        if (type === 'rain') {
          ctx.strokeStyle = 'rgba(180,210,255,0.5)'
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x, p.y + 10)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fill()
        }

        p.y += p.speed
        p.x += p.drift
        if (p.y > height) {
          p.y = -10
          p.x = Math.random() * width
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    draw()

    function handleResize() {
      if (!canvas) return
      width = canvas.width = canvas.offsetWidth
      height = canvas.height = canvas.offsetHeight
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', handleResize)
    }
  }, [type])

  const style =
    type === 'gradient'
      ? { background: `linear-gradient(135deg, ${value || '#8b5cf6'}55, transparent 70%), #0c0c14` }
      : type === 'solid'
      ? { background: value || '#0c0c14' }
      : type === 'starfield'
      ? { background: 'radial-gradient(ellipse at 50% 0%, #131022 0%, #05050a 70%)' }
      : { background: '#0c0c14' }

  return (
    <div className="relative" style={style}>
      {type === 'video' && value && (
        <video
          src={value}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
      )}
      {type === 'mesh' && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute -inset-1/4 opacity-70 blur-3xl animate-[float_9s_ease-in-out_infinite]"
            style={{ background: `radial-gradient(circle at 30% 30%, ${value || '#8b5cf6'}, transparent 60%)` }}
          />
          <div
            className="absolute -inset-1/4 opacity-60 blur-3xl animate-[float_11s_ease-in-out_infinite_1s]"
            style={{ background: `radial-gradient(circle at 70% 60%, #22d3ee, transparent 60%)` }}
          />
          <div
            className="absolute -inset-1/4 opacity-50 blur-3xl animate-[float_13s_ease-in-out_infinite_2s]"
            style={{ background: `radial-gradient(circle at 45% 85%, #f472b6, transparent 55%)` }}
          />
          <div className="absolute inset-0 bg-black/30" />
        </div>
      )}
      {['particles', 'snow', 'rain', 'stars', 'starfield'].includes(type) && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  )
}
