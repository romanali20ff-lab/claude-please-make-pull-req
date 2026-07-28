import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Music2, Pause, Play, Square, RotateCcw, RotateCw, Volume1, Volume2, VolumeX } from 'lucide-react'
import clsx from '@/lib/clsx'

interface Props {
  url: string
  title?: string | null
  /** From profile.style.colors.audio_control */
  accentColor?: string
  /** From profile.style.toggles.volume_control */
  showVolume?: boolean
  /** Newline-separated lyric lines, shown karaoke-style under the seek bar. */
  lyrics?: string | null
  /** From profile.style.toggles.audio_visualizer — draws animated bars synced to playback. */
  visualizer?: boolean
}

const VISUALIZER_BARS = 28

/** Animated bar visualizer driven by an AnalyserNode on the <audio> element. */
function AudioVisualizerBars({ audioEl, playing, color }: { audioEl: HTMLAudioElement | null; playing: boolean; color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>()
  const analyserRef = useRef<AnalyserNode | null>(null)
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!audioEl) return
    // Lazily create the AudioContext/graph once — reconnecting a
    // MediaElementSource to a new context throws, so this only ever runs once
    // per <audio> element instance.
    if (!ctxRef.current) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
        const ctx = new AudioCtx()
        const source = ctx.createMediaElementSource(audioEl)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 64
        source.connect(analyser)
        analyser.connect(ctx.destination)
        ctxRef.current = ctx
        analyserRef.current = analyser
        dataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
      } catch {
        // Autoplay-policy or CORS restrictions can block this; fail silently
        // and just show idle bars rather than crashing the player.
      }
    }
    if (ctxRef.current?.state === 'suspended') {
      ctxRef.current.resume().catch(() => {})
    }
  }, [audioEl])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx2d = canvas.getContext('2d')
    if (!ctx2d) return
    const dpr = window.devicePixelRatio || 1
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx2d.scale(dpr, dpr)

    function draw() {
      if (!ctx2d) return
      ctx2d.clearRect(0, 0, width, height)
      const analyser = analyserRef.current
      const data = dataRef.current
      const barWidth = width / VISUALIZER_BARS
      for (let i = 0; i < VISUALIZER_BARS; i++) {
        let value = 0.08
        if (analyser && data && playing) {
          analyser.getByteFrequencyData(data)
          const idx = Math.floor((i / VISUALIZER_BARS) * data.length)
          value = Math.max(0.08, data[idx] / 255)
        } else if (playing) {
          // Fallback idle animation if the analyser couldn't attach.
          value = 0.15 + Math.abs(Math.sin(Date.now() / 300 + i)) * 0.5
        }
        const barHeight = value * height
        ctx2d.fillStyle = color
        ctx2d.globalAlpha = 0.35 + value * 0.65
        const x = i * barWidth + barWidth * 0.2
        ctx2d.fillRect(x, height - barHeight, barWidth * 0.6, barHeight)
      }
      rafRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [playing, color])

  return <canvas ref={canvasRef} className="w-full h-10 mt-3" />
}

/** Falls back to a readable title parsed from the file name in the URL. */
function deriveTitle(url: string, title?: string | null) {
  if (title && title.trim()) return title.trim()
  try {
    const clean = decodeURIComponent(url.split('?')[0].split('#')[0])
    const file = clean.split('/').pop() ?? ''
    const withoutExt = file.replace(/\.[a-zA-Z0-9]+$/, '')
    const spaced = withoutExt.replace(/[-_]+/g, ' ').trim()
    return spaced || 'Now Playing'
  } catch {
    return 'Now Playing'
  }
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function MusicPlayer({ url, title, accentColor = '#ffffff', showVolume = false, lyrics, visualizer = false }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)

  const trackTitle = deriveTitle(url, title)

  const lyricLines = useMemo(
    () => (lyrics ?? '').split('\n').map((l) => l.trim()).filter(Boolean),
    [lyrics]
  )

  // Lines aren't individually timestamped, so we spread them evenly across
  // the track's duration and highlight whichever one the playhead is in —
  // close enough for the karaoke-style "now playing" look.
  const activeLine =
    lyricLines.length > 0 && duration > 0
      ? Math.min(lyricLines.length - 1, Math.floor((current / duration) * lyricLines.length))
      : -1

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onTime = () => setCurrent(audio.currentTime)
    const onLoaded = () => setDuration(audio.duration || 0)
    const onEnd = () => {
      setPlaying(false)
      setCurrent(0)
    }
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onLoaded)
    audio.addEventListener('ended', onEnd)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onLoaded)
      audio.removeEventListener('ended', onEnd)
    }
  }, [url])

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
    } else {
      audio.play().catch(() => {})
    }
    setPlaying(!playing)
  }

  function stop() {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
    setCurrent(0)
    setPlaying(false)
  }

  function skip(delta: number) {
    const audio = audioRef.current
    if (!audio) return
    const next = Math.min(Math.max(audio.currentTime + delta, 0), duration || audio.duration || Infinity)
    audio.currentTime = next
    setCurrent(next)
  }

  function seek(value: number) {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = value
    setCurrent(value)
  }

  function changeVolume(value: number) {
    const audio = audioRef.current
    setVolume(value)
    if (audio) audio.volume = value
  }

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const progressPct = duration > 0 ? (current / duration) * 100 : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-2xl p-4 mt-4"
    >
      <audio
        ref={(el) => {
          ;(audioRef as React.MutableRefObject<HTMLAudioElement | null>).current = el
          if (el && el !== audioEl) setAudioEl(el)
        }}
        src={url}
        preload="metadata"
        crossOrigin="anonymous"
      />

      <div className="flex items-center gap-3">
        <div
          className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', playing && 'animate-pulse')}
          style={{ backgroundColor: `${accentColor}1a`, color: accentColor }}
        >
          <Music2 className="h-4 w-4" />
        </div>
        <div className="min-w-0 text-left flex-1">
          <p className="text-sm font-medium truncate" style={{ color: accentColor }}>
            {trackTitle}
          </p>
          <p className="text-[11px] text-white/30">{playing ? 'Now playing' : 'Paused'} · profile music</p>
        </div>
      </div>

      {visualizer && <AudioVisualizerBars audioEl={audioEl} playing={playing} color={accentColor} />}

      {/* Seek bar */}
      <div className="mt-3">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          onChange={(e) => seek(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-current"
          style={{
            color: accentColor,
            background: `linear-gradient(to right, ${accentColor} ${progressPct}%, rgba(255,255,255,0.12) ${progressPct}%)`,
          }}
        />
        <div className="flex items-center justify-between mt-1 text-[10px] text-white/30 tabular-nums">
          <span>{formatTime(current)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Lyrics, karaoke-style: dim before/after lines, bright current line */}
      {activeLine >= 0 && (
        <div className="mt-4 text-center select-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLine}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
            >
              {activeLine > 0 && (
                <p className="text-[11px] text-white/25 truncate">{lyricLines[activeLine - 1]}</p>
              )}
              <p className="text-sm font-medium text-white mt-0.5 truncate">{lyricLines[activeLine]}</p>
              {activeLine < lyricLines.length - 1 && (
                <p className="text-[11px] text-white/25 mt-0.5 truncate">{lyricLines[activeLine + 1]}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Transport controls */}
      <div className="flex items-center justify-center gap-2 mt-3">
        <button
          onClick={() => skip(-10)}
          className="glass rounded-full p-2 hover:scale-105 transition-transform"
          aria-label="Rewind 10 seconds"
          title="Back 10s"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={togglePlay}
          className="glass rounded-full p-3 hover:scale-105 transition-transform"
          style={{ color: accentColor }}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          onClick={stop}
          className="glass rounded-full p-2 hover:scale-105 transition-transform"
          aria-label="Stop"
          title="Stop"
        >
          <Square className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => skip(10)}
          className="glass rounded-full p-2 hover:scale-105 transition-transform"
          aria-label="Forward 10 seconds"
          title="Forward 10s"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Volume control, shown when enabled in Appearance settings */}
      {showVolume && (
        <div className="flex items-center gap-2 mt-3 px-1">
          <VolumeIcon className="h-3.5 w-3.5 text-white/40 shrink-0" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            className="w-full h-1 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, ${accentColor} ${volume * 100}%, rgba(255,255,255,0.12) ${volume * 100}%)`,
            }}
          />
        </div>
      )}
    </motion.div>
  )
}
