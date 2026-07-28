/**
 * Tiny synthesized "entrance chime" played when a visitor lands on a profile
 * that has style.toggles.entrance_sound enabled. Deliberately NOT an <audio>
 * file — that would mean bundling/hosting an asset just for a two-note ping.
 * Browsers block audio autoplay before any user gesture, so this is invoked
 * on the profile's first pointerdown/keydown rather than on mount; see
 * useEntranceSound() below.
 */
export function playEntranceChime(accentColor?: string) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const now = ctx.currentTime

    // Two quick notes, a soft fifth apart, so it reads as a friendly "ding"
    // rather than a notification blare.
    const notes = [523.25, 783.99] // C5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const start = now + i * 0.09
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(0.12, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.55)
    })

    setTimeout(() => ctx.close().catch(() => {}), 900)
  } catch {
    // Web Audio unsupported or blocked — silently do nothing, it's decorative.
  }
}
