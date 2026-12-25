import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import CardsModal from './scenes/CardsModal'
import DeskScene from './scenes/DeskScene'
import LaptopScene from './scenes/LaptopScene'
import ResumeModal from './scenes/ResumeModal'
import WindowViewScene from './scenes/WindowViewScene'

// Top-level scene keys: desk | laptop | resume | cards | windowView
// 3D camera zoom/dolly is handled inside DeskScene's CameraRig; this layer only applies subtle backdrop blur
const BACKDROP_FILTER_BY_SCENE = {
  desk: 'blur(0px) brightness(1)',
  laptop: 'blur(6px) brightness(0.92)',
  windowView: 'blur(4px) brightness(0.84)',
  resume: 'blur(4px) brightness(0.88)',
  cards: 'blur(4px) brightness(0.88)',
}

export default function App() {
  const [activeScene, setActiveScene] = useState('desk')
  const [timeOfDay, setTimeOfDay] = useState('morning')
  const [isLaptopResumeOpen, setIsLaptopResumeOpen] = useState(false)

  const handleBackToDesk = useCallback(() => {
    setIsLaptopResumeOpen(false)
    setActiveScene('desk')
  }, [])

  const handleCloseResume = useCallback(() => {
    if (isLaptopResumeOpen) {
      setIsLaptopResumeOpen(false)
      return
    }
    setActiveScene('desk')
  }, [isLaptopResumeOpen])

  // Allow Esc from any zoomed scene or modal to step back cleanly
  useEffect(() => {
    if (activeScene === 'desk' && !isLaptopResumeOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (isLaptopResumeOpen) {
          setIsLaptopResumeOpen(false)
        } else {
          handleBackToDesk()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeScene, isLaptopResumeOpen, handleBackToDesk])

  const backdropFilter =
    BACKDROP_FILTER_BY_SCENE[activeScene] || BACKDROP_FILTER_BY_SCENE.desk

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#ede5da]">
      {/* Persistent Full-Bleed 3D Desk Layer */}
      <motion.div
        className="no-print h-full w-full"
        animate={{ filter: backdropFilter }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        <DeskScene
          activeScene={activeScene}
          timeOfDay={timeOfDay}
          onSelectScene={setActiveScene}
        />
      </motion.div>

      {/* Active Scene / Modal Overlays */}
      <AnimatePresence mode="wait">
        {activeScene === 'laptop' && (
          <LaptopScene
            key="laptop"
            onBackToDesk={handleBackToDesk}
            onOpenResume={() => setIsLaptopResumeOpen(true)}
          />
        )}

        {activeScene === 'windowView' && (
          <WindowViewScene
            key="windowView"
            timeOfDay={timeOfDay}
            onChangeTimeOfDay={setTimeOfDay}
            onBackToDesk={handleBackToDesk}
          />
        )}

        {activeScene === 'resume' && (
          <ResumeModal key="resume" onBackToDesk={handleCloseResume} />
        )}

        {activeScene === 'cards' && (
          <CardsModal key="cards" onBackToDesk={handleBackToDesk} />
        )}
      </AnimatePresence>

      {/* Resume Modal opened from inside the Laptop Desktop (keeps OS state intact) */}
      <AnimatePresence>
        {activeScene === 'laptop' && isLaptopResumeOpen && (
          <ResumeModal
            key="laptop-resume"
            backLabel="Back to desktop"
            onBackToDesk={() => setIsLaptopResumeOpen(false)}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
