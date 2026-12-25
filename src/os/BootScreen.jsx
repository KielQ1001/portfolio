import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/**
 * Minimalist monochrome Pear parody logo:
 * Sleek Apple-inspired pear silhouette with curved top leaf and crisp right-side bite.
 */
function PearLogo() {
  return (
    <svg
      viewBox="0 0 64 78"
      className="h-14 w-14 text-[#f3f3f5]"
      fill="currentColor"
      aria-label="Pear logo"
    >
      <defs>
        <mask id="pear-bite-mask">
          <rect width="64" height="78" fill="white" />
          {/* Crisp classic circular bite out of the right belly */}
          <circle cx="56.5" cy="46.5" r="11.5" fill="black" />
        </mask>
      </defs>

      {/* Curved Apple-style leaf perched cleanly above the neck */}
      <path d="M33.2 15.2C33.4 9.1 38.2 4.1 44.3 3.5C44.5 9.8 39.6 15.3 33.2 15.2Z" />

      {/* Sleek symmetric pear silhouette with right bite punched via mask */}
      <path
        mask="url(#pear-bite-mask)"
        d="M32 18.5C25.2 18.5 22.8 24.4 20.6 31.2C17.8 39.8 11.5 44.8 11.5 54.4C11.5 65.8 19.6 73.5 28.4 73.5C30.4 73.5 31.1 72.5 32 72.5C32.9 72.5 33.6 73.5 35.6 73.5C44.4 73.5 52.5 65.8 52.5 54.4C52.5 44.8 46.2 39.8 43.4 31.2C41.2 24.4 38.8 18.5 32 18.5Z"
      />
    </svg>
  )
}

/**
 * Brisk ~1.45s macOS-inspired Pear boot sequence:
 * - 0ms – 200ms: Subtle dark backlight wake-up glow (#0a0b0d -> #111215)
 * - 200ms – 1150ms: Monochrome Pear logo + thin eased loading bar (0% -> 100%)
 * - 1150ms – 1450ms: Smooth crossfade out revealing pre-mounted interactive desktop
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
      aria-label="Booting Portfolio OS"
      onClick={triggerSkip}
      initial={{ opacity: 1, backgroundColor: '#0a0b0d' }}
      animate={{
        opacity: isFadingOut ? 0 : 1,
        backgroundColor: stage === 'wake' ? '#0a0b0d' : '#111215',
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
      {/* Subtle radial dark backlight wake-up glow */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'wake' ? 0 : 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,255,255,0.045)_0%,rgba(17,18,21,0)_62%)]"
      />

      {/* Centered Monochrome Pear Logo + Minimalist Progress Pill */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{
          opacity: showLogo ? 1 : 0,
          scale: showLogo ? 1 : 0.96,
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center gap-7"
      >
        <PearLogo />

        {/* Thin understated macOS-style progress bar */}
        <div className="h-[3px] w-36 overflow-hidden rounded-full bg-white/15">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: showLogo ? 1 : 0 }}
            transition={{
              duration: fastSkip ? 0.12 : 0.92,
              ease: [0.25, 0.9, 0.3, 1],
            }}
            style={{ transformOrigin: 'left center' }}
            className="h-full w-full rounded-full bg-[#f3f3f5]"
          />
        </div>
      </motion.div>
    </motion.div>
  )
}
