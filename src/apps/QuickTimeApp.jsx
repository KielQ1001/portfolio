import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Film, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { assetUrl } from '../utils/assetUrl'

const SAMPLE_DURATION = 16

const SAMPLE_SCENES = [
  {
    step: '01 / 04',
    title: 'Sunlit 3D Studio Desk',
    caption: 'Procedural oak tabletop, damped camera parallax & interactive props.',
    bg: 'from-[#f4ece2] via-[#e7d6c3] to-[#d5bda5]',
    accent: '#9a5b3f',
  },
  {
    step: '02 / 04',
    title: 'Light-Mode macOS Shell',
    caption: 'Clamped title-bar dragging, z-index focus & magnifying Dock.',
    bg: 'from-[#edf2f6] via-[#dce5ed] to-[#c7d5e1]',
    accent: '#3e627e',
  },
  {
    step: '03 / 04',
    title: 'Local-First Notes & Settings',
    caption: 'Scratchpad notes, wallpapers & Dock preferences persisted locally.',
    bg: 'from-[#eef1ea] via-[#dde4d6] to-[#c7d2be]',
    accent: '#547054',
  },
  {
    step: '04 / 04',
    title: 'Dual-Mode Terminal & Finder',
    caption: 'Shell commands, Fuse.js Q&A search & clean document reader.',
    bg: 'from-[#ece9e4] via-[#dcd6ce] to-[#c7bfb5]',
    accent: '#57534e',
  },
]

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export default function QuickTimeApp() {
  const videoRef = useRef(null)
  const [videoStatus, setVideoStatus] = useState('loading') // 'loading' | 'ready' | 'fallback'
  const [samplePreview, setSamplePreview] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  // Drive smooth elapsed time when Sample Preview is active & playing
  useEffect(() => {
    if (videoStatus !== 'fallback' || !samplePreview || !isPlaying) {
      return undefined
    }

    let lastTs = performance.now()
    let rafId = 0

    const tick = (now) => {
      const dt = (now - lastTs) / 1000
      lastTs = now
      setCurrentTime((prev) => {
        const next = prev + dt
        return next >= SAMPLE_DURATION ? 0 : next
      })
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [videoStatus, samplePreview, isPlaying])

  const activeDuration =
    videoStatus === 'ready' ? duration : samplePreview ? SAMPLE_DURATION : 0
  const controlsEnabled = videoStatus === 'ready' || samplePreview

  const handleTogglePlay = () => {
    if (videoStatus === 'ready' && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
        setIsPlaying(false)
      } else {
        videoRef.current.play().catch(() => {})
        setIsPlaying(true)
      }
      return
    }

    if (videoStatus === 'fallback') {
      if (!samplePreview) {
        setSamplePreview(true)
        setCurrentTime(0)
        setIsPlaying(true)
      } else {
        setIsPlaying((prev) => !prev)
      }
    }
  }

  const handleScrub = (event) => {
    const nextTime = Number(event.target.value)
    setCurrentTime(nextTime)
    if (videoStatus === 'ready' && videoRef.current) {
      videoRef.current.currentTime = nextTime
    }
  }

  const handleToggleMute = () => {
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (videoRef.current) {
      videoRef.current.muted = nextMuted
    }
  }

  const handleToggleSamplePreview = () => {
    if (samplePreview) {
      setSamplePreview(false)
      setIsPlaying(false)
      setCurrentTime(0)
    } else {
      setSamplePreview(true)
      setCurrentTime(0)
      setIsPlaying(true)
    }
  }

  const sampleIndex = Math.min(
    SAMPLE_SCENES.length - 1,
    Math.floor((currentTime / SAMPLE_DURATION) * SAMPLE_SCENES.length),
  )
  const activeSlide = SAMPLE_SCENES[sampleIndex]

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#18181a] text-stone-100 select-none">
      {/* Main Media Stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        {/* Local HTML5 Video Element (metadata preloaded lazily) */}
        <video
          ref={videoRef}
          src={assetUrl('demo.mp4')}
          preload="metadata"
          playsInline
          muted={isMuted}
          onLoadedMetadata={(event) => {
            setDuration(event.currentTarget.duration || 0)
            setVideoStatus('ready')
          }}
          onTimeUpdate={(event) => {
            setCurrentTime(event.currentTarget.currentTime || 0)
          }}
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            setVideoStatus('fallback')
            setIsPlaying(false)
          }}
          className={`h-full w-full object-contain ${
            videoStatus === 'ready' ? 'block' : 'hidden'
          }`}
        />

        {/* Graceful Fallback or Sample Animated Preview */}
        {videoStatus !== 'ready' && (
          <div className="relative flex h-full w-full items-center justify-center p-6">
            {samplePreview ? (
              <div
                className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br p-6 text-center text-stone-900 ${activeSlide.bg}`}
              >
                <motion.div
                  key={activeSlide.step}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-md"
                >
                  <span className="inline-block rounded-full border border-stone-900/12 bg-white/75 px-3 py-0.5 font-mono text-[11px] font-medium text-stone-700">
                    Sample Walkthrough · {activeSlide.step}
                  </span>
                  <h2 className="mt-3 text-xl font-semibold tracking-tight text-stone-950">
                    {activeSlide.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {activeSlide.caption}
                  </p>

                  {/* Minimalist animated visual bar */}
                  <div className="mx-auto mt-5 flex h-24 w-64 items-end justify-center gap-2 rounded-xl border border-stone-900/10 bg-white/70 p-4 shadow-sm backdrop-blur-sm">
                    {[0.45, 0.8, 0.62, 0.92, 0.55].map((bar, idx) => (
                      <motion.div
                        key={idx}
                        animate={
                          isPlaying
                            ? {
                                scaleY: [bar, Math.min(1, bar + 0.25), bar * 0.75, bar],
                              }
                            : { scaleY: bar }
                        }
                        transition={{
                          duration: 1.6 + idx * 0.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        style={{
                          backgroundColor: activeSlide.accent,
                          transformOrigin: 'bottom',
                        }}
                        className="h-full w-6 rounded-md opacity-75"
                      />
                    ))}
                  </div>
                </motion.div>

                <button
                  type="button"
                  onClick={handleToggleSamplePreview}
                  className="absolute top-3 right-3 cursor-pointer rounded-full border border-stone-900/12 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-stone-700 backdrop-blur-sm transition hover:bg-white"
                >
                  Exit preview
                </button>
              </div>
            ) : (
              <div className="flex max-w-sm flex-col items-center text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-stone-300">
                  <Film className="h-5 w-5" strokeWidth={1.75} />
                </div>

                <h2 className="text-sm font-medium tracking-tight text-stone-100">
                  No demo video loaded
                </h2>

                <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                  Drop a <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">demo.mp4</code> file into{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">/public</code> to preview your walkthrough here.
                </p>

                <button
                  type="button"
                  onClick={handleToggleSamplePreview}
                  className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-stone-100 transition hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#e0b074]" />
                  <span>Play sample animated preview</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Custom Minimal macOS QuickTime Control Bar */}
      <div className="flex shrink-0 items-center gap-3 border-t border-white/[0.08] bg-[#212124]/95 px-4 py-2.5 backdrop-blur-xl">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-stone-100 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5" />
          )}
        </button>

        <span className="w-9 shrink-0 text-right font-mono text-[11px] text-stone-300 tabular-nums">
          {formatTime(currentTime)}
        </span>

        <input
          type="range"
          min={0}
          max={activeDuration || 1}
          step={0.1}
          value={Math.min(currentTime, activeDuration || 1)}
          disabled={!controlsEnabled}
          onChange={handleScrub}
          aria-label="Playback position"
          className="h-1 flex-1 cursor-pointer accent-[#e0b074] disabled:cursor-not-allowed disabled:opacity-40"
        />

        <span className="w-9 shrink-0 font-mono text-[11px] text-stone-400 tabular-nums">
          {formatTime(activeDuration)}
        </span>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-stone-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  )
}
