// Avatar decorations shown as a ring/overlay around the profile photo.
// Two kinds:
//  - SVG decorations: lightweight, drawn with CSS variables, no assets needed.
//  - Image decorations: animated WEBP overlays shipped in /public/decorations.
//    Each source asset ships with a solid placeholder avatar baked into its
//    center, so it's pre-processed (see the mask script used to generate
//    these files) to punch a transparent hole in the middle before being
//    added here — that's what lets the *real* profile avatar show through
//    instead of the decoration's own fake one. Add more by dropping a
//    similarly-processed WEBP in public/decorations and adding an entry
//    below with imageDecoration(...).

import type { ReactNode } from 'react'

export interface Decoration {
  id: string
  label: string
  /** Requires a Pro plan to select. Free/none decorations omit this. */
  pro?: boolean
  render: (accent: string) => ReactNode
}

function imageDecoration(id: string, label: string, file: string, pro: boolean): Decoration {
  return {
    id,
    label,
    pro,
    render: () => (
      <img
        src={`/decorations/${file}`}
        alt=""
        draggable={false}
        // Sized so the transparent hole baked into the asset (~83% of the
        // image's width) lines up with the real avatar underneath, which
        // fills this whole box. The image is centered via inset-0 — no
        // manual offset needed since the hole itself is centered in the
        // source asset.
        className="pointer-events-none select-none absolute inset-0 h-full w-full scale-[1.205] object-contain"
      />
    ),
  }
}

export const DECORATIONS: Decoration[] = [
  {
    id: 'none',
    label: 'None',
    render: () => null,
  },
  {
    id: 'ring-solid',
    label: 'Solid Ring',
    pro: true,
    render: (accent) => (
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r="47" fill="none" stroke={accent} strokeWidth="4" />
      </svg>
    ),
  },
  {
    id: 'ring-dashed',
    label: 'Dashed Ring',
    pro: true,
    render: (accent) => (
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r="47" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="8 6" />
      </svg>
    ),
  },
  {
    id: 'ring-double',
    label: 'Double Ring',
    pro: true,
    render: (accent) => (
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r="47" fill="none" stroke={accent} strokeWidth="2.5" />
        <circle cx="50" cy="50" r="40" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.5" />
      </svg>
    ),
  },
  {
    id: 'ring-glow',
    label: 'Glow Ring',
    pro: true,
    render: (accent) => (
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <filter id="deco-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="50" cy="50" r="47" fill="none" stroke={accent} strokeWidth="3" filter="url(#deco-glow)" />
      </svg>
    ),
  },
  {
    id: 'ring-arc',
    label: 'Arc Ring',
    pro: true,
    render: (accent) => (
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke={accent}
          strokeWidth="4"
          strokeDasharray="180 300"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'ring-dots',
    label: 'Dotted Ring',
    pro: true,
    render: (accent) => (
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r="47" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round" />
      </svg>
    ),
  },

  // ─── Animated decorations ────────────────────────────────────────────
  // 3 free, the rest Pro-only.
  imageDecoration('deco-venom', 'Serpent Ring', 'venom-ring.webp', false),
  imageDecoration('deco-toxic', 'Toxic Pulse', 'toxic-pulse.webp', false),
  imageDecoration('deco-neon-fang', 'Neon Fang', 'neon-fang.webp', false),

  imageDecoration('deco-shadow-halo', 'Shadow Halo', 'shadow-halo.webp', true),
  imageDecoration('deco-ember', 'Ember Ring', 'ember-ring.webp', true),
  imageDecoration('deco-frost', 'Frost Ring', 'frost-ring.webp', true),
  imageDecoration('deco-galaxy', 'Galaxy Halo', 'galaxy-halo.webp', true),
  imageDecoration('deco-royal-gold', 'Royal Gold', 'royal-gold.webp', true),
  imageDecoration('deco-cyber', 'Cyber Ring', 'cyber-ring.webp', true),
  imageDecoration('deco-storm', 'Storm Ring', 'storm-ring.webp', true),
  imageDecoration('deco-emerald', 'Emerald Ring', 'emerald-ring.webp', true),
  imageDecoration('deco-starlight', 'Starlight Ring', 'starlight-ring.webp', true),
]

export function getDecoration(id: string | null | undefined): Decoration {
  return DECORATIONS.find((d) => d.id === id) ?? DECORATIONS[0]
}
