import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useWindowManager } from './WindowContext'

const WINDOW_EASE = [0.22, 1, 0.36, 1]

export default function WindowFrame({ win, getBounds, children }) {
  const {
    activeWindowId,
    closeWindow,
    focusWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    moveWindow,
  } = useWindowManager()

  const isActive = activeWindowId === win.id && !win.isMinimized
  const dragCleanupRef = useRef(null)

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.()
    }
  }, [])

  const handleTitleBarPointerDown = (event) => {
    if (event.button !== 0) return
    if (event.target.closest('button')) return

    focusWindow(win.id)
    if (win.isMaximized) return

    event.preventDefault()

    const startClientX = event.clientX
    const startClientY = event.clientY
    const originX = win.x
    const originY = win.y

    const handlePointerMove = (moveEvent) => {
      const dx = moveEvent.clientX - startClientX
      const dy = moveEvent.clientY - startClientY
      moveWindow(win.id, originX + dx, originY + dy, getBounds())
    }

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
      dragCleanupRef.current = null
    }

    dragCleanupRef.current?.()
    dragCleanupRef.current = handlePointerUp

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
  }

  const bounds = getBounds()
  const maxWidth = Math.max(320, (bounds?.width || 1000) - 12)
  const maxHeight = Math.max(240, (bounds?.height || 620) - 82)

  const frameLeft = win.isMaximized ? 6 : win.x
  const frameTop = win.isMaximized ? 6 : win.y
  const frameWidth = win.isMaximized ? maxWidth : win.width
  const frameHeight = win.isMaximized ? maxHeight : win.height

  return (
    <motion.section
      role="dialog"
      aria-label={win.title}
      aria-hidden={win.isMinimized}
      style={{
        left: frameLeft,
        top: frameTop,
        width: frameWidth,
        height: frameHeight,
        zIndex: win.zIndex,
      }}
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={
        win.isMinimized
          ? { opacity: 0, scale: 0.72, y: 130 }
          : { opacity: 1, scale: 1, y: 0 }
      }
      exit={{ opacity: 0, scale: 0.96, y: 8 }}
      transition={{ duration: 0.19, ease: WINDOW_EASE }}
      onPointerDownCapture={() => {
        if (!win.isMinimized) {
          focusWindow(win.id)
        }
      }}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
      className={`absolute flex flex-col overflow-hidden rounded-xl border bg-white/95 backdrop-blur-xl transition-shadow duration-150 ${
        win.isMinimized ? 'pointer-events-none' : 'pointer-events-auto'
      } ${
        isActive
          ? 'border-stone-900/12 shadow-[0_22px_50px_rgba(36,24,14,0.20),0_6px_16px_rgba(36,24,14,0.09)]'
          : 'border-stone-900/8 shadow-[0_10px_28px_rgba(36,24,14,0.11),0_2px_6px_rgba(36,24,14,0.06)]'
      }`}
    >
      {/* Title Bar — exclusive drag handle */}
      <div
        data-role="window-titlebar"
        onPointerDown={handleTitleBarPointerDown}
        onDoubleClick={() => toggleMaximizeWindow(win.id)}
        className={`flex h-10 shrink-0 items-center justify-between border-b px-3.5 select-none ${
          win.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        } ${
          isActive
            ? 'border-stone-900/[0.07] bg-gradient-to-b from-white to-[#f8f6f3]'
            : 'border-stone-900/[0.05] bg-[#f7f5f2]/90'
        }`}
      >
        {/* macOS Traffic Lights */}
        <div className="group/lights flex items-center gap-2">
          <button
            type="button"
            aria-label={`Close ${win.title}`}
            onClick={(event) => {
              event.stopPropagation()
              closeWindow(win.id)
            }}
            className={`flex h-3 w-3 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-500 ${
              isActive
                ? 'border-[#e0443e] bg-[#ff5f57]'
                : 'border-stone-400/35 bg-stone-300/85 group-hover/lights:border-[#e0443e] group-hover/lights:bg-[#ff5f57]'
            }`}
          >
            <span className="text-[9px] leading-none font-bold text-[#610b08] opacity-0 transition-opacity group-hover/lights:opacity-100">
              ×
            </span>
          </button>

          <button
            type="button"
            aria-label={`Minimize ${win.title}`}
            onClick={(event) => {
              event.stopPropagation()
              minimizeWindow(win.id)
            }}
            className={`flex h-3 w-3 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-500 ${
              isActive
                ? 'border-[#d89e24] bg-[#febc2e]'
                : 'border-stone-400/35 bg-stone-300/85 group-hover/lights:border-[#d89e24] group-hover/lights:bg-[#febc2e]'
            }`}
          >
            <span className="text-[9px] leading-none font-bold text-[#754d05] opacity-0 transition-opacity group-hover/lights:opacity-100">
              −
            </span>
          </button>

          <button
            type="button"
            aria-label={
              win.isMaximized ? `Restore ${win.title}` : `Maximize ${win.title}`
            }
            onClick={(event) => {
              event.stopPropagation()
              toggleMaximizeWindow(win.id)
            }}
            className={`flex h-3 w-3 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-stone-500 ${
              isActive
                ? 'border-[#1aab29] bg-[#28c840]'
                : 'border-stone-400/35 bg-stone-300/85 group-hover/lights:border-[#1aab29] group-hover/lights:bg-[#28c840]'
            }`}
          >
            <span className="text-[9px] leading-none font-bold text-[#0b5414] opacity-0 transition-opacity group-hover/lights:opacity-100">
              +
            </span>
          </button>
        </div>

        {/* Centered Window Title */}
        <h2
          className={`pointer-events-none truncate px-3 text-[12.5px] font-medium tracking-[-0.01em] ${
            isActive ? 'text-stone-800' : 'text-stone-400'
          }`}
        >
          {win.title}
        </h2>

        {/* Right Spacer to keep title visually centered */}
        <div className="w-[52px]" aria-hidden="true" />
      </div>

      {/* Window Body Content — non-draggable */}
      <div className="relative flex-1 overflow-auto bg-white">{children}</div>
    </motion.section>
  )
}
