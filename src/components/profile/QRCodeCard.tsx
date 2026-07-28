import { useState } from 'react'
import { Download, Copy, Check } from 'lucide-react'
import GlassCard from '@/components/ui/GlassCard'

export default function QRCodeCard({ username }: { username: string }) {
  const [copied, setCopied] = useState(false)
  const profileUrl = `${window.location.origin}/${username}`
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(profileUrl)}`

  function copyLink() {
    navigator.clipboard.writeText(profileUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <GlassCard className="p-6" hoverLift={false}>
      <h3 className="text-sm font-medium mb-1">Shareable QR code</h3>
      <p className="text-xs text-white/40 mb-4">Scan to open your profile instantly — great for stickers, cards, or streams.</p>
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="rounded-2xl overflow-hidden border border-white/10 bg-white p-2 shrink-0">
          <img src={qrSrc} alt="Profile QR code" width={140} height={140} className="block" />
        </div>
        <div className="flex-1 min-w-0 w-full space-y-2">
          <p className="text-xs text-white/40 truncate">{profileUrl}</p>
          <div className="flex flex-wrap gap-2">
            <a
              href={qrSrc.replace('320x320', '600x600')}
              download={`${username}-qr.png`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-white/70 hover:text-white hover:border-white/20 transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> Download PNG
            </a>
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-white/70 hover:text-white hover:border-white/20 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
