import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Copy, Minus, Square, X } from 'lucide-react'
import { APP_REGISTRY } from './appRegistry'
import { useWindowManager } from './WindowContext'

const WINDOW_EASE = [0.22, 1, 0.36, 1]
const INTERACTIVE_SELECTOR = 'button, input, a, [data-no-drag]'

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
  const spec = APP_REGISTRY[win.appId]
  const isDark = spec?.theme === 'dark'
  const usesCustomTitleBar = Boolean(spec?.customTitleBar)
  const dragCleanupRef = useRef(null)

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.()
    }
  }, [])

  const handleTitleBarPointerDown = (event) => {
    if (event.button !== 0) return
    if (event.target.closest(INTERACTIVE_SELECTOR)) return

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

  const handleTitleBarDoubleClick = (event) => {
    if (event.target.closest(INTERACTIVE_SELECTOR)) return
    toggleMaximizeWindow(win.id)
  }

  const bounds = getBounds()
  const maxWidth = Math.max(320, bounds?.width || 1000)
  const maxHeight = Math.max(240, bounds?.height || 600)

  const frameLeft = win.isMaximized ? 0 : win.x
  const frameTop = win.isMaximized ? 0 : win.y
  const frameWidth = win.isMaximized ? maxWidth : win.width
  const frameHeight = win.isMaximized ? maxHeight : win.height

  // Shared right-aligned Windows 11 Caption Controls (Minimize, Maximize/Restore, Close)
  const captionButtons = (
    <div className="flex h-full shrink-0 items-stretch">
      <button
        type="button"
        aria-label={`Minimize ${win.title}`}
        title="Minimize"
        onClick={(event) => {
          event.stopPropagation()
          minimizeWindow(win.id)
        }}
        className={`flex w-11 cursor-pointer items-center justify-center transition-colors focus-visible:outline-none ${
          isDark
            ? 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
            : 'text-zinc-600 hover:bg-black/[0.06] hover:text-zinc-950'
        }`}
      >
        <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
      </button>

      <button
        type="button"
        aria-label={
          win.isMaximized ? `Restore ${win.title}` : `Maximize ${win.title}`
        }
        title={win.isMaximized ? 'Restore Down' : 'Maximize'}
        onClick={(event) => {
          event.stopPropagation()
          toggleMaximizeWindow(win.id)
        }}
        className={`flex w-11 cursor-pointer items-center justify-center transition-colors focus-visible:outline-none ${
          isDark
            ? 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
            : 'text-zinc-600 hover:bg-black/[0.06] hover:text-zinc-950'
        }`}
      >
        {win.isMaximized ? (
          <Copy className="h-3 w-3 -scale-x-100" strokeWidth={1.6} />
        ) : (
          <Square className="h-3 w-3" strokeWidth={1.6} />
        )}
      </button>

      <button
        type="button"
        aria-label={`Close ${win.title}`}
        title="Close"
        onClick={(event) => {
          event.stopPropagation()
          closeWindow(win.id)
        }}
        className={`flex w-11 cursor-pointer items-center justify-center transition-colors hover:bg-[#c42b1c] hover:text-white focus-visible:outline-none ${
          isDark ? 'text-zinc-300' : 'text-zinc-700'
        }`}
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.7} />
      </button>
    </div>
  )

  const handleSectionPointerDown = (event) => {
    event.stopPropagation()
    if (!event.target.closest('[data-role="window-titlebar"]')) return
    handleTitleBarPointerDown(event)
  }

  const handleSectionDoubleClick = (event) => {
    if (!event.target.closest('[data-role="window-titlebar"]')) return
    handleTitleBarDoubleClick(event)
  }

  const titleBar = {
    captionButtons,
    isActive,
    isMaximized: win.isMaximized,
    dragProps: {
      'data-role': 'window-titlebar',
    },
  }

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
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={
        win.isMinimized
          ? { opacity: 0, scale: 0.78, y: 120 }
          : { opacity: 1, scale: 1, y: 0 }
      }
      exit={{ opacity: 0, scale: 0.97, y: 6 }}
      transition={{ duration: 0.17, ease: WINDOW_EASE }}
      onPointerDownCapture={() => {
        if (!win.isMinimized) {
          focusWindow(win.id)
        }
      }}
      onPointerDown={handleSectionPointerDown}
      onDoubleClick={handleSectionDoubleClick}
      onClick={(event) => event.stopPropagation()}
      className={`absolute flex flex-col overflow-hidden border transition-shadow duration-150 ${
        win.isMaximized ? 'rounded-none' : 'rounded-[8px]'
      } ${win.isMinimized ? 'pointer-events-none' : 'pointer-events-auto'} ${
        isDark
          ? isActive
            ? 'border-white/15 bg-[#1f1f1f] text-zinc-100 shadow-[0_24px_56px_rgba(0,0,0,0.55),0_4px_14px_rgba(0,0,0,0.3)]'
            : 'border-white/10 bg-[#1f1f1f] text-zinc-300 shadow-[0_12px_30px_rgba(0,0,0,0.38)]'
          : isActive
            ? 'border-black/15 bg-white text-zinc-900 shadow-[0_22px_50px_rgba(0,0,0,0.28),0_4px_14px_rgba(0,0,0,0.12)]'
            : 'border-black/10 bg-white text-zinc-700 shadow-[0_10px_28px_rgba(0,0,0,0.16)]'
      }`}
    >
      {/* Standard Windows 11 Title Bar for non-tabbed apps */}
      {!usesCustomTitleBar && (
        <div
          {...titleBar.dragProps}
          className={`flex h-9 shrink-0 items-center justify-between border-b pl-3 select-none ${
            win.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          } ${
            isDark
              ? isActive
                ? 'border-white/[0.07] bg-[#202020]'
                : 'border-white/[0.05] bg-[#262626]'
              : isActive
                ? 'border-zinc-900/[0.07] bg-[#f3f3f3]'
                : 'border-zinc-900/[0.05] bg-[#f7f7f7]'
          }`}
        >
          {/* Left-aligned App Icon + Window Title */}
          <div className="pointer-events-none flex min-w-0 items-center gap-2 pr-3">
            {spec?.icon && (
              <img
                src={spec.icon}
                alt=""
                draggable={false}
                className={`h-4 w-4 shrink-0 object-contain ${
                  isDark && spec.iconInvertOnDark ? 'brightness-0 invert opacity-90' : ''
                }`}
              />
            )}
            <h2
              className={`truncate text-[12px] font-normal tracking-[-0.005em] ${
                isDark
                  ? isActive
                    ? 'text-zinc-100'
                    : 'text-zinc-400'
                  : isActive
                    ? 'text-zinc-800'
                    : 'text-zinc-500'
              }`}
            >
              {win.title}
            </h2>
          </div>

          {captionButtons}
        </div>
      )}

      {/* Window Body Content (tabbed apps receive titleBar to merge tabs + caption controls in one bar) */}
      <div
        className={`relative flex-1 overflow-hidden ${
          isDark ? 'bg-[#191919]' : 'bg-white'
        }`}
      >
        {typeof children === 'function' ? children(titleBar) : children}
      </div>
    </motion.section>
  )
}
