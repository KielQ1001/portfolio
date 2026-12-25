import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import DeskCanvas from './desk3d/DeskCanvas'

const HOVER_LABELS = {
  laptop: 'Laptop',
  resume: 'Resume',
  cards: 'Cards',
  windowView: 'Window',
}

const DOLLY_DURATION_MS = 450

export default function DeskScene({ onSelectScene, activeScene, timeOfDay }) {
  const [hoveredTarget, setHoveredTarget] = useState(null)
  const [pendingTarget, setPendingTarget] = useState(null)
  const timerRef = useRef(null)

  const isInteractive = activeScene === 'desk' && pendingTarget === null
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
    document.body.style.cursor =
      isInteractive && hoveredTarget ? 'pointer' : 'auto'
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [isInteractive, hoveredTarget])

  const handleHoverChange = useCallback(
    (nextTarget) => {
      if (!isInteractive) return
      setHoveredTarget(nextTarget)
    },
    [isInteractive],
  )

  const handleSelectProp = useCallback(
    (targetId) => {
      if (!isInteractive) return

      setHoveredTarget(null)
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

  const hoverLabel =
    isInteractive && hoveredTarget ? HOVER_LABELS[hoveredTarget] : null

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#ede5da] select-none">
      <DeskCanvas
        cameraGoal={cameraGoal}
        hoveredTarget={isInteractive ? hoveredTarget : null}
        timeOfDay={timeOfDay}
        interactive={isInteractive}
        onHoverChange={handleHoverChange}
        onSelectProp={handleSelectProp}
      />

      {/* Ultra-minimal hover-only bottom caption */}
      <AnimatePresence>
        {hoverLabel && (
          <motion.div
            key={hoverLabel}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 0.68, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center"
          >
            <span className="text-xs font-medium tracking-[0.14em] text-stone-800 uppercase">
              {hoverLabel}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
