import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Clash Display"', '"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        base: {
          900: '#12121c',
          950: '#0c0c14',
        },
        accent: {
          violet: '#8b5cf6',
          cyan: '#22d3ee',
          pink: '#f472b6',
        },
      },
      backgroundImage: {
        'aura-gradient': 'linear-gradient(135deg, #8b5cf6 0%, #f472b6 50%, #22d3ee 100%)',
        'grid-glow':
          'radial-gradient(circle at 20% -10%, rgba(139,92,246,0.25), transparent 40%), radial-gradient(circle at 90% 10%, rgba(34,211,238,0.18), transparent 40%), linear-gradient(#0c0c14, #0c0c14)',
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(139,92,246,0.55)',
        'glow-cyan': '0 0 40px -8px rgba(34,211,238,0.55)',
      },
      keyframes: {
        float: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(4%, -6%) scale(1.08)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'border-spin': {
          '100%': { transform: 'rotate(360deg)' },
        },
        'badge-glow': {
          '0%, 100%': { boxShadow: '0 0 6px -1px var(--badge-glow-color, #8b5cf6), 0 0 2px 0 var(--badge-glow-color, #8b5cf6)' },
          '50%': { boxShadow: '0 0 16px 2px var(--badge-glow-color, #8b5cf6), 0 0 6px 0 var(--badge-glow-color, #8b5cf6)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        glitch: {
          '0%, 100%': { transform: 'translate(0, 0)', textShadow: '0 0 0 transparent' },
          '20%': { transform: 'translate(-2px, 1px)', textShadow: '2px 0 #f472b6, -2px 0 #22d3ee' },
          '40%': { transform: 'translate(2px, -1px)', textShadow: '-2px 0 #f472b6, 2px 0 #22d3ee' },
          '60%': { transform: 'translate(-1px, 0)', textShadow: '1px 0 #f472b6, -1px 0 #22d3ee' },
          '80%': { transform: 'translate(1px, 1px)', textShadow: '0 0 0 transparent' },
        },
      },
      animation: {
        float: 'float 4s linear infinite',
        aurora: 'aurora 18s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
        'border-spin': 'border-spin 4s linear infinite',
        'badge-glow': 'badge-glow 2.2s ease-in-out infinite',
        blink: 'blink 1s steps(1) infinite',
        glitch: 'glitch 2.5s infinite',
      },
    },
  },
  plugins: [],
} satisfies Config
