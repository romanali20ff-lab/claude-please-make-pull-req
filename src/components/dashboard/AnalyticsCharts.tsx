import { useMemo, useState } from 'react'

interface Point {
  date: string // ISO yyyy-mm-dd
  views: number
}

/** Smooth SVG area/line chart with a gradient fill and a hover tooltip. */
export function ViewsLineChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const width = 640
  const height = 160
  const padding = 8

  const max = Math.max(1, ...data.map((d) => d.views))
  const stepX = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0

  const points = data.map((d, i) => ({
    x: padding + i * stepX,
    y: height - padding - (d.views / max) * (height - padding * 2),
    ...d,
  }))

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1]?.x ?? 0} ${height - padding} L ${points[0]?.x ?? 0} ${height - padding} Z`

  if (data.length === 0) {
    return <div className="h-40 flex items-center justify-center text-xs text-white/25">No views yet</div>
  }

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40" preserveAspectRatio="none">
        <defs>
          <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="viewsStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#viewsFill)" />
        <path d={linePath} fill="none" stroke="url(#viewsStroke)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={i}>
            <rect
              x={p.x - stepX / 2}
              y={0}
              width={Math.max(stepX, 4)}
              height={height}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover((h) => (h === i ? null : h))}
            />
            {hover === i && (
              <>
                <line x1={p.x} y1={0} x2={p.x} y2={height} stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <circle cx={p.x} cy={p.y} r="4" fill="#fff" />
              </>
            )}
          </g>
        ))}
      </svg>
      {hover !== null && points[hover] && (
        <div
          className="absolute -top-1 -translate-x-1/2 -translate-y-full rounded-lg bg-base-900 border border-white/10 px-2.5 py-1.5 text-[11px] whitespace-nowrap pointer-events-none shadow-lg"
          style={{ left: `${(points[hover].x / width) * 100}%` }}
        >
          <div className="font-medium">{points[hover].views.toLocaleString()} views</div>
          <div className="text-white/40">{points[hover].date}</div>
        </div>
      )}
    </div>
  )
}

const DAY_MS = 86400000

/** GitHub-style contribution heatmap for the last ~90 days of views. */
export function ViewsHeatmap({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<{ date: string; views: number; x: number; y: number } | null>(null)

  const { weeks, max } = useMemo(() => {
    const byDate = new Map(data.map((d) => [d.date, d.views]))
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const days: Point[] = []
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today.getTime() - i * DAY_MS)
      const iso = d.toISOString().slice(0, 10)
      days.push({ date: iso, views: byDate.get(iso) ?? 0 })
    }
    // Pad the front so the grid starts on a Sunday column.
    const firstDow = new Date(days[0].date).getDay()
    const padded: (Point | null)[] = [...Array(firstDow).fill(null), ...days]
    const weeks: (Point | null)[][] = []
    for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7))
    return { weeks, max: Math.max(1, ...days.map((d) => d.views)) }
  }, [data])

  function colorFor(views: number) {
    if (views === 0) return 'rgba(255,255,255,0.06)'
    const t = Math.min(1, views / max)
    // Interpolate a low-opacity violet toward a bright pink/cyan-ish glow.
    const alpha = 0.25 + t * 0.75
    return `rgba(139, 92, 246, ${alpha})`
  }

  return (
    <div className="relative">
      <div className="flex gap-[3px] overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day, di) =>
              day ? (
                <div
                  key={di}
                  className="h-[10px] w-[10px] rounded-[2px] cursor-default"
                  style={{ backgroundColor: colorFor(day.views) }}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    setHover({ date: day.date, views: day.views, x: rect.left, y: rect.top })
                  }}
                  onMouseLeave={() => setHover(null)}
                />
              ) : (
                <div key={di} className="h-[10px] w-[10px]" />
              )
            )}
          </div>
        ))}
      </div>
      {hover && (
        <div
          className="fixed z-50 -translate-x-1/2 -translate-y-full rounded-lg bg-base-900 border border-white/10 px-2.5 py-1.5 text-[11px] whitespace-nowrap pointer-events-none shadow-lg"
          style={{ left: hover.x, top: hover.y - 6 }}
        >
          <div className="font-medium">{hover.views.toLocaleString()} views</div>
          <div className="text-white/40">{hover.date}</div>
        </div>
      )}
    </div>
  )
}
