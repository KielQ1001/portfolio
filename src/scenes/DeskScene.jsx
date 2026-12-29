import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import DeskCanvas from './desk3d/DeskCanvas'

const HOVER_LABELS = {
  laptop: 'Laptop',
  resume: 'Resume',
  'cert-ibm': 'IBM Certificate',
  'cert-google': 'Google Certificate',
  spinner: 'Fidget spinner',
  contact: 'Email me',
  windowView: 'Window',
  clock: 'Time of day',
}

const DOLLY_DURATION_MS = 420

export default function DeskScene({
  onSelectScene,
  onPreloadLaptop,
  activeScene,
  laptopPhase,
  lighting,
  onLaptopSettled,
  onUpdateScreenRect,
  resumeZoom,
  resumeScroll,
  onToggleResumeZoom,
  onCycleLighting,
}) {
  const [hoveredTarget, setHoveredTarget] = useState(null)
  const [pendingTarget, setPendingTarget] = useState(null)
  const timerRef = useRef(null)

  const isInteractive = activeScene === 'desk' && pendingTarget === null
  const isLaptopOpen = activeScene === 'laptop' || pendingTarget === 'laptop'
  const isResumePickedUp = activeScene === 'resume'
  const activeCertificateId =
    activeScene === 'cert-ibm' || activeScene === 'cert-google'
      ? activeScene
      : null
  const isInspectingPrint = isResumePickedUp || Boolean(activeCertificateId)
  const cameraGoal =
    activeScene !== 'desk' ? activeScene : pendingTarget || 'desk'

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (isInspectingPrint && hoveredTarget === 'zoom-in') {
      document.body.style.cursor = 'zoom-in'
    } else if (isInspectingPrint && hoveredTarget === 'zoom-out') {
      document.body.style.cursor = 'zoom-out'
    } else if (isInteractive && hoveredTarget) {
      document.body.style.cursor = 'pointer'
    } else {
      document.body.style.cursor = 'auto'
    }
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [isInteractive, isInspectingPrint, hoveredTarget])

  const handleHoverChange = useCallback(
    (nextTarget) => {
      if (!isInteractive && !isInspectingPrint) return
      if (nextTarget === 'laptop') {
        onPreloadLaptop?.()
      }
      setHoveredTarget(nextTarget)
    },
    [isInteractive, isInspectingPrint, onPreloadLaptop],
  )

  const handleSelectProp = useCallback(
    (targetId, payload) => {
      if (!isInteractive) return

      setHoveredTarget(null)

      // Laptop, Resume, Certificates, and Contact transition immediately so 3D animations sync cleanly
      if (
        targetId === 'laptop' ||
        targetId === 'resume' ||
        targetId === 'cert-ibm' ||
        targetId === 'cert-google' ||
        targetId === 'contact'
      ) {
        onSelectScene(targetId, payload)
        return
      }

      // Window dollies right up to the sash panes before fading in the minimal HUD
      setPendingTarget(targetId)

      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
      }

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        setPendingTarget(null)
        onSelectScene(targetId)
      }, DOLLY_DURATION_MS)
    },
    [isInteractive, onSelectScene],
  )

  const handlePutDownResume = useCallback(() => {
    if (activeScene === 'resume' || activeCertificateId) {
      setHoveredTarget(null)
      onSelectScene('desk')
    }
  }, [activeScene, activeCertificateId, onSelectScene])

  const hoverLabel =
    isInteractive && hoveredTarget ? HOVER_LABELS[hoveredTarget] : null

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#231f1d] select-none">
      <DeskCanvas
        cameraGoal={cameraGoal}
        hoveredTarget={isInteractive ? hoveredTarget : null}
        lighting={lighting}
        interactive={isInteractive}
        isLaptopOpen={isLaptopOpen}
        laptopPhase={laptopPhase}
        isResumePickedUp={isResumePickedUp}
        activeCertificateId={activeCertificateId}
        resumeZoom={resumeZoom}
        resumeScroll={resumeScroll}
        onLaptopSettled={onLaptopSettled}
        onUpdateScreenRect={onUpdateScreenRect}
        onHoverChange={handleHoverChange}
        onSelectProp={handleSelectProp}
        onPutDownResume={handlePutDownResume}
        onToggleResumeZoom={onToggleResumeZoom}
        onCycleLighting={onCycleLighting}
      />

      {/* Ultra-minimal hover-only bottom caption */}
      <AnimatePresence>
        {hoverLabel && (
          <motion.div
            key={hoverLabel}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.72, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center"
          >
            <span
              className={`text-xs font-medium tracking-[0.14em] uppercase ${
                lighting.isNightPhase ? 'text-stone-200' : 'text-stone-900'
              }`}
            >
              {hoverLabel}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
