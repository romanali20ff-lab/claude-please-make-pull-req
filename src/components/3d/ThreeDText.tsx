'use client'

import React, { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

interface ThreeDTextProps {
  text: string
  className?: string
}

export function ThreeDText({ text, className }: ThreeDTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 30, stiffness: 150, mass: 0.5 }
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [12, -12]), springConfig)
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rect = ref.current?.getBoundingClientRect()
      if (!rect) return

      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const x = (e.clientX - centerX) / rect.width
      const y = (e.clientY - centerY) / rect.height

      mouseX.set(x)
      mouseY.set(y)
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [mouseX, mouseY])

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        perspective: 800,
        display: 'inline-block',
        transformStyle: 'preserve-3d',
        rotateX,
        rotateY,
      }}
    >
      <div
        style={{
          position: 'relative',
          textShadow: '0 0 20px rgba(168, 85, 247, 0.4), 0 0 60px rgba(99, 102, 241, 0.2)',
        }}
      >
        {text}
      </div>
    </motion.div>
  )
}
