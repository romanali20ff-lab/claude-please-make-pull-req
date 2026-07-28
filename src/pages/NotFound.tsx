import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import AnimatedButton from '@/components/ui/AnimatedButton'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-grid-glow flex items-center justify-center px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <img src="/logo.png" alt="yourpage" className="h-14 w-14 mx-auto mb-6 drop-shadow-[0_0_16px_rgba(139,92,246,0.6)]" />
        <div className="font-display text-8xl font-semibold text-gradient">404</div>
        <p className="mt-4 text-white/50">This page drifted off into the void.</p>
        <Link to="/" className="inline-block mt-8">
          <AnimatedButton>Back to home</AnimatedButton>
        </Link>
      </motion.div>
    </div>
  )
}
