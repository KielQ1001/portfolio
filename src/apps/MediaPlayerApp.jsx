import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { OS_ICONS } from '../os/osIcons'
import { assetUrl } from '../utils/assetUrl'

const SAMPLE_DURATION = 16

const SAMPLE_SCENES = [
  {
    step: '01 / 04',
    title: 'Sunlit 3D Studio Desk',
    caption: 'Cherry wood tabletop, PBR props, live Sydney lighting & damped camera rig.',
    bg: 'from-[#162742] via-[#1c3457] to-[#122238]',
    accent: '#60cdff',
  },
  {
    step: '02 / 04',
    title: 'Windows 11 Portfolio Shell',
    caption: 'MSI boot sequence, Mica taskbar, Start Menu, File Explorer & Notepad.',
    bg: 'from-[#172033] via-[#1e2d4a] to-[#131b2b]',
    accent: '#60cdff',
  },
  {
    step: '03 / 04',
    title: 'Local-First Notepad & Settings',
    caption: 'Scratchpad notes and stock Windows 11 wallpapers persisted in localStorage.',
    bg: 'from-[#192836] via-[#21374a] to-[#14202b]',
    accent: '#7dd3fc',
  },
  {
    step: '04 / 04',
    title: 'PowerShell Q&A & Chrome',
    caption: 'Fuzzy Fuse.js Q&A console, WiseTickets preview & GitHub/LinkedIn shortcuts.',
    bg: 'from-[#181d2e] via-[#232b45] to-[#131724]',
    accent: '#93c5fd',
  },
]

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export default function MediaPlayerApp() {
  const videoRef = useRef(null)
  const [videoStatus, setVideoStatus] = useState('loading') // 'loading' | 'ready' | 'fallback'
  const [samplePreview, setSamplePreview] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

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
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#181818] text-zinc-100 select-none">
      {/* Main Media Stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#141414]">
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

        {videoStatus !== 'ready' && (
          <div className="relative flex h-full w-full items-center justify-center p-6">
            {samplePreview ? (
              <div
                className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br p-6 text-center text-white ${activeSlide.bg}`}
              >
                <motion.div
                  key={activeSlide.step}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-md"
                >
                  <span className="inline-block rounded-full border border-[#60cdff]/30 bg-[#60cdff]/10 px-3 py-0.5 font-mono text-[11px] font-medium text-[#60cdff]">
                    Sample Walkthrough · {activeSlide.step}
                  </span>
                  <h2 className="mt-3 text-xl font-semibold tracking-tight text-white">
                    {activeSlide.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                    {activeSlide.caption}
                  </p>

                  <div className="mx-auto mt-5 flex h-24 w-64 items-end justify-center gap-2 rounded-lg border border-white/10 bg-black/25 p-4 backdrop-blur-sm">
                    {[0.45, 0.8, 0.62, 0.92, 0.55].map((bar, idx) => (
                      <motion.div
                        key={idx}
                        animate={
                          isPlaying
                            ? {
                                scaleY: [
                                  bar,
                                  Math.min(1, bar + 0.25),
                                  bar * 0.75,
                                  bar,
                                ],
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
                        className="h-full w-6 rounded-sm opacity-80"
                      />
                    ))}
                  </div>
                </motion.div>

                <button
                  type="button"
                  onClick={handleToggleSamplePreview}
                  className="absolute top-3 right-3 cursor-pointer rounded-md border border-white/15 bg-black/35 px-2.5 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-sm transition hover:bg-black/55"
                >
                  Exit preview
                </button>
              </div>
            ) : (
              <div className="flex max-w-sm flex-col items-center text-center">
                <img
                  src={OS_ICONS.media}
                  alt="Windows Media Player"
                  draggable={false}
                  className="mb-4 h-12 w-12 object-contain"
                />

                <h2 className="text-sm font-semibold tracking-tight text-zinc-100">
                  No demo video loaded
                </h2>

                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Drop a{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
                    demo.mp4
                  </code>{' '}
                  file into{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
                    /public
                  </code>{' '}
                  to play your walkthrough inside Media Player.
                </p>

                <button
                  type="button"
                  onClick={handleToggleSamplePreview}
                  className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#0078d4] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#1a86d9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60cdff]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Play sample animated preview</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Windows 11 Media Player Bottom Transport Bar */}
      <div className="flex shrink-0 flex-col gap-2 border-t border-white/[0.08] bg-[#202020] px-4 py-2.5">
        {/* Timeline Scrub Bar */}
        <div className="flex items-center gap-3">
          <span className="w-9 shrink-0 text-right font-mono text-[11px] text-zinc-400 tabular-nums">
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
            className="h-1 flex-1 cursor-pointer accent-[#60cdff] disabled:cursor-not-allowed disabled:opacity-40"
          />
          <span className="w-9 shrink-0 font-mono text-[11px] text-zinc-400 tabular-nums">
            {formatTime(activeDuration)}
          </span>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-zinc-400">
            {videoStatus === 'ready'
              ? 'demo.mp4'
              : samplePreview
                ? 'Portfolio Walkthrough (Sample)'
                : 'Media Player'}
          </span>

          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#60cdff] text-zinc-950 transition hover:bg-[#7ad6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60cdff]"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
