import { Link } from 'react-router-dom'
import { Github, Twitter } from 'lucide-react'
import { DISCORD_INVITE_URL } from '@/components/layout/Navbar'
import { DiscordLogo } from '@/lib/brandIcons'

export default function Footer() {
  return (
    <footer className="border-t border-white/5 mt-32">
      <div className="mx-auto max-w-6xl px-6 py-14 grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2">
          <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg">
            <img src="/logo.png" alt="yourpage" className="h-7 w-7 drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
            <span className="text-gradient">yourpage</span>
          </Link>
          <p className="mt-3 text-sm text-white/40 max-w-xs">
            One link. Infinite personality. Build a bio page that actually feels like you.
          </p>
          <div className="flex gap-4 mt-5 text-white/40">
            <a href={DISCORD_INVITE_URL} target="_blank" rel="noreferrer" aria-label="Discord" className="hover:text-white transition-colors"><DiscordLogo className="h-5 w-5" /></a>
            <a href="#" aria-label="GitHub" className="hover:text-white transition-colors"><Github className="h-5 w-5" /></a>
            <a href="#" aria-label="Twitter" className="hover:text-white transition-colors"><Twitter className="h-5 w-5" /></a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-white/80 mb-3">Product</h4>
          <ul className="space-y-2 text-sm text-white/40">
            <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
            <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
            <li><Link to="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link></li>
            <li><a href="/#faq" className="hover:text-white transition-colors">FAQ</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-medium text-white/80 mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-white/40">
            <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
          </ul>
        </div>
      </div>
      <div className="text-center text-xs text-white/25 pb-8">
        © {new Date().getFullYear()} yourpage. All rights reserved.
      </div>
    </footer>
  )
}
