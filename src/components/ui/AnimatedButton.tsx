import { motion, HTMLMotionProps } from 'framer-motion'
import { ReactNode, useRef, useState } from 'react'
import clsx from '@/lib/clsx'

interface AnimatedButtonProps extends Omit<HTMLMotionProps<'button'>, 'ref'> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  className?: string
}

export default function AnimatedButton({
  children,
  variant = 'primary',
  className,
  ...rest
}: AnimatedButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left - rect.width / 2) * 0.25
    const y = (e.clientY - rect.top - rect.height / 2) * 0.25
    setOffset({ x, y })
  }

  const base = 'relative inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-medium text-sm transition-shadow duration-300 select-none'
  const variants: Record<string, string> = {
    primary: 'bg-aura-gradient text-white shadow-glow hover:shadow-glow-cyan',
    secondary: 'glass text-white hover:border-white/20',
    ghost: 'text-white/80 hover:text-white',
  }

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 150, damping: 12, mass: 0.3 }}
      whileTap={{ scale: 0.95 }}
      className={clsx(base, variants[variant], className)}
      {...rest}
    >
      {children}
    </motion.button>
  )
}
