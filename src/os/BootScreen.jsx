import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { OS_ICONS } from './osIcons'

/**
 * Brisk ~1.45s MSI / Windows 11 boot sequence:
 * - 0ms – 200ms: Subtle dark backlight wake-up glow (#0a0b0d -> #0f1116)
 * - 200ms – 1150ms: Centered MSI logo + authentic Windows 11 circular spinning loader
 * - 1150ms – 1450ms: Smooth crossfade out revealing pre-mounted Windows 11 desktop
 * Supports click or Space/Enter to skip directly to the desktop.
 */
export default function BootScreen({ onComplete }) {
  const [stage, setStage] = useState('wake') // 'wake' | 'loading' | 'fadeout'
  const [fastSkip, setFastSkip] = useState(false)
  const completedRef = useRef(false)
  const timersRef = useRef([])

  const finishBoot = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete?.()
  }, [onComplete])

  const triggerSkip = useCallback(() => {
    if (completedRef.current) return
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
    setFastSkip(true)
    setStage('fadeout')
    const id = window.setTimeout(finishBoot, 160)
    timersRef.current.push(id)
  }, [finishBoot])

  useEffect(() => {
    const t1 = window.setTimeout(() => setStage('loading'), 200)
    const t2 = window.setTimeout(() => setStage('fadeout'), 1150)
    const t3 = window.setTimeout(finishBoot, 1450)
    timersRef.current = [t1, t2, t3]

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
      timersRef.current = []
    }
  }, [finishBoot])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault()
        triggerSkip()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [triggerSkip])

  const isFadingOut = stage === 'fadeout'
  const showLogo = stage === 'loading' || stage === 'fadeout'

  return (
    <motion.div
      role="status"
      aria-label="Starting Windows 11"
      onClick={triggerSkip}
      initial={{ opacity: 1, backgroundColor: '#0a0b0d' }}
      animate={{
        opacity: isFadingOut ? 0 : 1,
        backgroundColor: stage === 'wake' ? '#0a0b0d' : '#0f1116',
      }}
      transition={{
        opacity: {
          duration: fastSkip ? 0.16 : 0.3,
          ease: [0.22, 1, 0.36, 1],
        },
        backgroundColor: {
          duration: 0.24,
          ease: 'easeOut',
        },
      }}
      className="absolute inset-0 z-50 flex cursor-pointer flex-col items-center justify-center select-none"
    >
      {/* Subtle backlight wake glow */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'wake' ? 0 : 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(120,175,255,0.055)_0%,rgba(15,17,22,0)_62%)]"
      />

      {/* Centered MSI Logo + Windows 11 Circular Spinning Loader */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{
          opacity: showLogo ? 1 : 0,
          scale: showLogo ? 1 : 0.96,
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center gap-12"
      >
        <img
          src={OS_ICONS.msi}
          alt="MSI"
          draggable={false}
          className="h-24 w-24 object-contain opacity-95"
        />

        {/* Authentic Windows 11 minimal circular arc spinner */}
        <motion.svg
          viewBox="0 0 36 36"
          className="h-7 w-7 text-white/90"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.05, repeat: Infinity, ease: 'linear' }}
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r="14"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeWidth="2.6"
          />
          <circle
            cx="18"
            cy="18"
            r="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="28 64"
          />
        </motion.svg>
      </motion.div>
    </motion.div>
  )
}
