import { useEffect } from 'react'
import Lenis from 'lenis'

/**
 * Mounts a Lenis smooth-scroll instance on the document for the lifetime of
 * the component that calls this hook (typically once, near the app root).
 */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    let rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [enabled])
}
