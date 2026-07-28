import { useEffect, useState } from 'react'

interface Props {
  text: string
  className?: string
  style?: React.CSSProperties
  /** ms per character while typing */
  speed?: number
  /** ms to hold once fully typed, before deleting and looping */
  holdMs?: number
}

/**
 * Types the bio out one character at a time, holds, deletes, and loops —
 * with a blinking `|` cursor at the caret, matching the "a|" typing look
 * used on reference profile cards. Falls back to plain static text if the
 * string is empty.
 */
export default function TypewriterBio({ text, className, style, speed = 45, holdMs = 1800 }: Props) {
  const [display, setDisplay] = useState('')
  const [phase, setPhase] = useState<'typing' | 'holding' | 'deleting'>('typing')

  useEffect(() => {
    setDisplay('')
    setPhase('typing')
  }, [text])

  useEffect(() => {
    if (!text) return

    if (phase === 'typing') {
      if (display.length < text.length) {
        const t = setTimeout(() => setDisplay(text.slice(0, display.length + 1)), speed)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => setPhase('holding'), holdMs)
      return () => clearTimeout(t)
    }

    if (phase === 'holding') {
      const t = setTimeout(() => setPhase('deleting'), holdMs)
      return () => clearTimeout(t)
    }

    // deleting
    if (display.length > 0) {
      const t = setTimeout(() => setDisplay(text.slice(0, display.length - 1)), speed / 1.6)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setPhase('typing'), 400)
    return () => clearTimeout(t)
  }, [display, phase, text, speed, holdMs])

  if (!text) return null

  return (
    <p className={className} style={style}>
      {display}
      <span className="inline-block w-[2px] -mb-[2px] h-[1em] ml-0.5 bg-current animate-blink" />
    </p>
  )
}
