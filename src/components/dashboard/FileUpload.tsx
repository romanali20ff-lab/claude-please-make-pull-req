import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { UploadCloud, Loader2, X, Music2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import clsx from '@/lib/clsx'

interface FileUploadProps {
  label: string
  /** Current uploaded URL, if any (shown as a preview). */
  value: string | null
  onChange: (url: string | null) => void
  /** Supabase Storage bucket to upload into. Create it once — see schema.sql. */
  bucket: string
  /** Path prefix inside the bucket, typically the user id. */
  pathPrefix: string
  accept?: 'image' | 'video' | 'image+video' | 'audio'
  shape?: 'circle' | 'banner' | 'square' | 'audio'
  maxSizeMb?: number
  /** If true, animated GIFs and video files are rejected for non-Pro users. */
  restrictAnimatedToPro?: boolean
  isPro?: boolean
}

const ACCEPT_MAP = {
  image: 'image/png,image/jpeg,image/webp,image/gif',
  video: 'video/mp4,video/webm',
  'image+video': 'image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm',
  audio: 'audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a,audio/aac,audio/mp4',
}

/**
 * Drag-and-drop uploader for avatars, banners, and appearance backgrounds
 * (image or video). Uploads directly to Supabase Storage from the browser
 * using the authenticated user's session, then hands the public URL back
 * via onChange — callers just save that URL on the profile row like before.
 *
 * Requires a public Storage bucket (see the `-- Storage buckets` section
 * added to schema.sql) with a policy allowing authenticated users to write
 * to their own `${user.id}/...` path.
 */
export default function FileUpload({
  label,
  value,
  onChange,
  bucket,
  pathPrefix,
  accept = 'image',
  shape = 'square',
  maxSizeMb = 25,
  restrictAnimatedToPro = false,
  isPro = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const isVideo = value ? /\.(mp4|webm)(\?|$)/i.test(value) : false
  const isAudio = accept === 'audio'
  const fileName = value ? decodeURIComponent(value.split('/').pop()?.split('?')[0] ?? '') : ''

  async function upload(file: File) {
    setError(null)

    if (restrictAnimatedToPro && !isPro) {
      const isGif = file.type === 'image/gif'
      const isVideoFile = file.type.startsWith('video/')
      if (isGif || isVideoFile) {
        setError('Animated GIFs and videos require Pro. Upgrade to use one as your image.')
        return
      }
    }

    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`File is too large (max ${maxSizeMb}MB).`)
      return
    }
    setUploading(true)
    setProgress(0)

    const ext = file.name.split('.').pop()
    const path = `${pathPrefix}/${Date.now()}.${ext}`

    // Fake a light progress ramp — supabase-js's storage upload doesn't
    // expose byte-level progress events, so this just gives visual feedback
    // rather than leaving the bar frozen at 0 during the request.
    const tick = setInterval(() => setProgress((p) => Math.min(p + 12, 90)), 180)

    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })

    clearInterval(tick)

    if (uploadError) {
      setUploading(false)
      setError(uploadError.message)
      return
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    setProgress(100)
    setTimeout(() => {
      setUploading(false)
      onChange(data.publicUrl)
    }, 200)
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0]
    if (file) upload(file)
  }

  const shapeCls =
    shape === 'circle'
      ? 'aspect-square rounded-full flex-col'
      : shape === 'banner'
      ? 'aspect-[3/1] rounded-xl flex-col'
      : shape === 'audio'
      ? '!aspect-auto h-14 rounded-xl flex-row px-3 gap-3'
      : 'aspect-square rounded-xl flex-col'

  return (
    <div>
      <span className="text-xs text-white/40">{label}</span>
      <div
        className={clsx(
          'group relative mt-1.5 flex cursor-pointer items-center justify-center overflow-hidden border border-dashed border-white/15 bg-white/5 transition-colors',
          shapeCls,
          dragOver && 'border-accent-violet/60 bg-accent-violet/10'
        )}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_MAP[accept]}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {value && !uploading ? (
          <>
            {isAudio ? (
              <>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-violet/15 text-accent-violet">
                  <Music2 className="h-4 w-4" />
                </div>
                <span className="min-w-0 flex-1 truncate text-left text-xs text-white/60">{fileName || 'Audio file'}</span>
              </>
            ) : isVideo ? (
              <video src={value} className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline />
            ) : (
              <img src={value} className="absolute inset-0 h-full w-full object-cover" alt="" />
            )}
            {!isAudio && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition-all group-hover:bg-black/50 group-hover:opacity-100">
                <span className="text-xs font-medium text-white">Replace</span>
              </div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation()
                onChange(null)
              }}
              className={clsx(
                'text-white/70 hover:text-white z-10',
                isAudio ? 'shrink-0 rounded-full bg-white/5 p-1.5' : 'absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1'
              )}
              aria-label="Remove"
            >
              <X className="h-3 w-3" />
            </button>
          </>
        ) : uploading ? (
          <div className="flex flex-col items-center gap-2 px-4">
            <Loader2 className="h-5 w-5 animate-spin text-accent-violet" />
            <div className="h-1 w-24 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full bg-aura-gradient"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>
        ) : (
          <div className={clsx('flex items-center gap-1.5 text-center', isAudio ? 'flex-row px-2' : 'flex-col px-4')}>
            <UploadCloud className="h-5 w-5 text-white/30 group-hover:text-white/50 transition-colors shrink-0" />
            <span className="text-[11px] text-white/30 group-hover:text-white/50 transition-colors">
              {isAudio ? 'Drop or click to upload audio' : `Drop or click to upload${accept === 'image+video' ? ' (image or video)' : ''}`}
            </span>
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}
