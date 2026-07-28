import { motion } from "framer-motion"
import { useEffect, useState } from "react"

interface AnimatedLoaderProps {
  message?: string
}

export default function AnimatedLoader({ message = "Loading..." }: AnimatedLoaderProps) {
  const [displayedText, setDisplayedText] = useState("")

  useEffect(() => {
    setDisplayedText("")
    let i = 0
    const interval = setInterval(() => {
      setDisplayedText(message.slice(0, i + 1))
      i++
      if (i >= message.length) clearInterval(interval)
    }, 80)
    return () => clearInterval(interval)
  }, [message])

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="relative flex items-center justify-center">
        <motion.div
          className="absolute w-20 h-20 rounded-full bg-blue-500/30 blur-xl"
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-purple-600 shadow-lg shadow-blue-500/50"
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear",
          }}
        />
        <motion.div
          className="absolute w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>
      <p className="mt-8 text-lg font-mono text-slate-300 tracking-widest uppercase">
        {displayedText}
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.6, repeat: Infinity }}
          className="ml-0.5"
        >
          _
        </motion.span>
      </p>
    </div>
  )
}
