import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDownToLine,
  ArrowLeft,
  ExternalLink,
  Moon,
  Printer,
  Sun,
  Sunrise,
  Sunset,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import ResumeDocument from './apps/ResumeDocument'
import { CERTIFICATES } from './data/certificates'
import ContactCard from './scenes/ContactCard'
import DeskScene from './scenes/DeskScene'
import {
  computeLightingState,
  getLightingModeMeta,
  getNextLightingMode,
} from './scenes/desk3d/timeOfDay'

// Code-split the Windows 11 OS shell out of the initial desk bundle; preload seamlessly on laptop hover
const loadLaptopScene = () => import('./scenes/LaptopScene')
const LaptopScene = lazy(loadLaptopScene)

function LightingIcon({ modeId, isNight }) {
  if (modeId === 'morning') return <Sunrise className="h-3.5 w-3.5 text-amber-600" />
  if (modeId === 'golden') return <Sunset className="h-3.5 w-3.5 text-amber-600" />
  if (modeId === 'night' || (modeId === 'auto' && isNight)) {
    return <Moon className="h-3.5 w-3.5 text-slate-600" />
  }
  return <Sun className="h-3.5 w-3.5 text-amber-600" />
}

export default function App() {
  const [activeScene, setActiveScene] = useState('desk')
  const [laptopPhase, setLaptopPhase] = useState('closed') // 'closed' | 'opening' | 'booting' | 'ready' | 'powering-down'
  const [lightingMode, setLightingMode] = useState('auto')
  const [clockTick, setClockTick] = useState(() => new Date())
  const [timeToast, setTimeToast] = useState(null)
  const [resumeZoom, setResumeZoom] = useState(false)
  const [resumeScroll, setResumeScroll] = useState(-0.55)
  const [contactAnchor, setContactAnchor] = useState(null)

  const screenOverlayRef = useRef(null)
  const toastTimerRef = useRef(null)
  const powerDownTimerRef = useRef(null)

  // Refresh live Sydney clock once per minute in Auto mode (paused while Windows 11 is active)
  useEffect(() => {
    if (lightingMode !== 'auto' || laptopPhase === 'ready') return undefined
    const interval = window.setInterval(() => {
      setClockTick(new Date())
    }, 60000)
    return () => window.clearInterval(interval)
  }, [lightingMode, laptopPhase])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current)
      }
      if (powerDownTimerRef.current) {
        window.clearTimeout(powerDownTimerRef.current)
      }
    }
  }, [])

  const lighting = useMemo(
    () => computeLightingState(lightingMode, clockTick),
    [lightingMode, clockTick],
  )

  const handleSelectScene = useCallback((nextScene, payload) => {
    if (powerDownTimerRef.current) {
      window.clearTimeout(powerDownTimerRef.current)
      powerDownTimerRef.current = null
    }
    if (nextScene === 'resume') {
      setResumeZoom(false)
      setResumeScroll(-0.55)
    }
    if (nextScene === 'cert-ibm' || nextScene === 'cert-google') {
      setResumeZoom(false)
      setResumeScroll(0)
    }
    if (nextScene === 'contact') {
      setContactAnchor(payload?.anchor ?? null)
    } else {
      setContactAnchor(null)
    }
    if (nextScene === 'laptop') {
      setLaptopPhase('opening')
    } else {
      setLaptopPhase('closed')
    }
    setActiveScene(nextScene)
  }, [])

  const handleBackToDesk = useCallback(() => {
    if (activeScene === 'laptop') {
      if (laptopPhase === 'powering-down') return
      if (laptopPhase === 'opening') {
        setLaptopPhase('closed')
        setActiveScene('desk')
        return
      }
      // Smooth ~200ms fade-to-black power-down before unmounting overlay and closing lid
      setLaptopPhase('powering-down')
      if (powerDownTimerRef.current) {
        window.clearTimeout(powerDownTimerRef.current)
      }
      powerDownTimerRef.current = window.setTimeout(() => {
        powerDownTimerRef.current = null
        setLaptopPhase('closed')
        setActiveScene('desk')
      }, 215)
      return
    }

    setResumeZoom(false)
    setResumeScroll(-0.55)
    setActiveScene('desk')
  }, [activeScene, laptopPhase])

  const handleLaptopSettled = useCallback(() => {
    setLaptopPhase((prev) => (prev === 'opening' ? 'booting' : prev))
  }, [])

  const handleBootComplete = useCallback(() => {
    setLaptopPhase((prev) => (prev === 'booting' ? 'ready' : prev))
  }, [])

  const handleUpdateScreenRect = useCallback((rect) => {
    const el = screenOverlayRef.current
    if (!el) return
    if (!rect) {
      el.style.opacity = '0'
      el.style.pointerEvents = 'none'
      return
    }
    el.style.left = `${rect.left}px`
    el.style.top = `${rect.top}px`
    el.style.width = `${rect.width}px`
    el.style.height = `${rect.height}px`
    el.style.opacity = rect.visible ? '1' : '0'
    el.style.pointerEvents = rect.visible ? 'auto' : 'none'
  }, [])

  const handleToggleResumeZoom = useCallback(() => {
    setResumeZoom((prev) => {
      const next = !prev
      if (next) {
        setResumeScroll(activeScene === 'resume' ? -0.55 : 0)
      }
      return next
    })
  }, [activeScene])

  const handleCycleLighting = useCallback(() => {
    const nextId = getNextLightingMode(lightingMode)
    const meta = getLightingModeMeta(nextId)
    setClockTick(new Date())
    setLightingMode(nextId)
    setTimeToast(`Time: ${meta.label}`)

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null
      setTimeToast(null)
    }, 2000)
  }, [lightingMode])

  const activeCertificate = useMemo(
    () => CERTIFICATES.find((c) => c.id === activeScene) || null,
    [activeScene],
  )

  // Mouse wheel zooms & pans smoothly through the lifted 3D resume paper or framed certificate
  useEffect(() => {
    if (activeScene !== 'resume' && !activeCertificate) return undefined

    const onWheel = (event) => {
      event.preventDefault()
      if (!resumeZoom && event.deltaY > 12) {
        setResumeZoom(true)
        setResumeScroll(activeScene === 'resume' ? -0.55 : 0)
        return
      }
      if (resumeZoom) {
        setResumeScroll((prev) => {
          const next = Math.max(-1, Math.min(1, prev + event.deltaY * 0.0022))
          return next
        })
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [activeScene, activeCertificate, resumeZoom])

  // Keyboard shortcuts: Esc to step back to desk, T to cycle lighting mode (outside inputs)
  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        event.target?.isContentEditable

      if (event.key === 'Escape' && activeScene !== 'desk') {
        handleBackToDesk()
        return
      }

      if (
        !isEditable &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        (event.key === 't' || event.key === 'T')
      ) {
        event.preventDefault()
        handleCycleLighting()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeScene, handleBackToDesk, handleCycleLighting])

  const handlePreloadLaptop = useCallback(() => {
    loadLaptopScene()
  }, [])

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#231f1d]">
      {/* Persistent Full-Bleed Live 3D Studio Layer (locked fixed inset-0 for 0.00 CLS) */}
      <div className="no-print fixed inset-0 overflow-hidden">
        <DeskScene
          activeScene={activeScene}
          laptopPhase={laptopPhase}
          lighting={lighting}
          onLaptopSettled={handleLaptopSettled}
          onUpdateScreenRect={handleUpdateScreenRect}
          onPreloadLaptop={handlePreloadLaptop}
          resumeZoom={resumeZoom}
          resumeScroll={resumeScroll}
          onSelectScene={handleSelectScene}
          onToggleResumeZoom={handleToggleResumeZoom}
          onCycleLighting={handleCycleLighting}
        />
      </div>

      {/* Active Scene Overlays */}
      <AnimatePresence mode="wait">
        {activeScene === 'laptop' && (
          <Suspense key="laptop" fallback={null}>
            <LaptopScene
              laptopPhase={laptopPhase}
              onBootComplete={handleBootComplete}
              screenOverlayRef={screenOverlayRef}
              onBackToDesk={handleBackToDesk}
            />
          </Suspense>
        )}

        {activeScene === 'contact' && (
          <ContactCard
            key="contact"
            anchor={contactAnchor}
            onClose={handleBackToDesk}
          />
        )}

        {/* Ultra-minimal translucent bottom actions while holding the 3D Resume sheet */}
        {activeScene === 'resume' && (
          <motion.div
            key="resume-pickup-actions"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="no-print pointer-events-none fixed inset-x-0 bottom-5 z-30 flex items-center justify-between gap-2 px-5 sm:px-7"
          >
            <button
              type="button"
              onClick={handleBackToDesk}
              className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/55 px-3.5 py-1.5 text-xs font-medium text-stone-100 shadow-[0_6px_18px_rgba(0,0,0,0.22)] backdrop-blur-md transition hover:bg-stone-950/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-stone-300" />
              <span>Put down</span>
            </button>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleResumeZoom}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/55 px-3.5 py-1.5 text-xs font-medium text-stone-100 shadow-[0_6px_18px_rgba(0,0,0,0.22)] backdrop-blur-md transition hover:bg-stone-950/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                {resumeZoom ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5 text-stone-300" />
                    <span>Zoom out</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5 text-stone-300" />
                    <span>Zoom in</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-stone-900 shadow-[0_6px_18px_rgba(0,0,0,0.18)] backdrop-blur-md transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <Printer className="h-3.5 w-3.5 text-stone-700" />
                <span>Print</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Ultra-minimal translucent bottom actions while inspecting a framed Certificate */}
        {activeCertificate && (
          <motion.div
            key={`cert-pickup-actions-${activeCertificate.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="no-print pointer-events-none fixed inset-x-0 bottom-5 z-30 flex items-center justify-between gap-2 px-5 sm:px-7"
          >
            <button
              type="button"
              onClick={handleBackToDesk}
              className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/55 px-3.5 py-1.5 text-xs font-medium text-stone-100 shadow-[0_6px_18px_rgba(0,0,0,0.22)] backdrop-blur-md transition hover:bg-stone-950/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-stone-300" />
              <span>Put back</span>
            </button>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleResumeZoom}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-stone-950/55 px-3.5 py-1.5 text-xs font-medium text-stone-100 shadow-[0_6px_18px_rgba(0,0,0,0.22)] backdrop-blur-md transition hover:bg-stone-950/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                {resumeZoom ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5 text-stone-300" />
                    <span>Zoom out</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5 text-stone-300" />
                    <span>Zoom in</span>
                  </>
                )}
              </button>

              <a
                href={activeCertificate.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-stone-900 shadow-[0_6px_18px_rgba(0,0,0,0.18)] backdrop-blur-md transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <span>Open PDF</span>
                <ExternalLink className="h-3.5 w-3.5 text-stone-700" />
              </a>
            </div>
          </motion.div>
        )}

        {/* Minimal corner HUD ONLY while zoomed into the live 3D window view */}
        {activeScene === 'windowView' && (
          <motion.div
            key="windowView-hud"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="no-print pointer-events-none fixed inset-0 z-30"
          >
            <button
              type="button"
              onClick={handleBackToDesk}
              className="pointer-events-auto absolute top-5 left-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-900/10 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-stone-800 shadow-[0_6px_18px_rgba(20,14,10,0.16)] backdrop-blur-md transition hover:bg-white hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-stone-600" strokeWidth={2} />
              <span>Back to desk</span>
            </button>

            <button
              type="button"
              onClick={handleCycleLighting}
              title="Click or press T to cycle lighting modes"
              className="pointer-events-auto absolute top-5 right-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-stone-900/10 bg-white/88 px-3.5 py-1.5 text-xs font-medium text-stone-800 shadow-[0_6px_18px_rgba(20,14,10,0.16)] backdrop-blur-md transition hover:bg-white hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <LightingIcon
                modeId={lighting.modeId}
                isNight={lighting.isNightPhase}
              />
              <span className="font-semibold tracking-[0.08em] text-stone-700 uppercase">
                Bondi Beach
              </span>
              <span className="text-stone-300">·</span>
              <span className="text-stone-500">Sydney</span>
              <span className="text-stone-300">·</span>
              <span className="font-mono text-[11.5px] text-stone-800 tabular-nums">
                {lighting.formattedClock}
              </span>
              <span className="text-stone-300">·</span>
              <span>{lighting.shortLabel}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brief 2-second fading status pill when cycling time-of-day (Wall Clock click or T key) */}
      <AnimatePresence>
        {timeToast && (
          <motion.div
            key={timeToast}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="no-print pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center"
          >
            <div className="rounded-full border border-white/20 bg-stone-950/65 px-3.5 py-1.5 text-xs font-medium text-stone-100 shadow-lg backdrop-blur-md">
              {timeToast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shared @media print Resume Sheet rendered from /src/data/resumeData.js */}
      <div className="print-only-resume hidden bg-white text-stone-950">
        <ResumeDocument compact />
      </div>
    </main>
  )
}
