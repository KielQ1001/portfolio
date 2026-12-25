import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { getWallpaperById } from '../data/wallpapers'
import DesktopIcons from './DesktopIcons'
import Dock from './Dock'
import MenuBar from './MenuBar'
import { WindowProvider, useWindowManager } from './WindowContext'
import WindowFrame from './WindowFrame'

function ArchitecturalWallpaper({ wallpaper }) {
  const { palette } = wallpaper

  return (
    <div
      aria-hidden="true"
      style={{ background: wallpaper.backgroundStyle }}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 760"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="archSunWash" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.sunlight} stopOpacity="0.65" />
            <stop offset="55%" stopColor={palette.sand} stopOpacity="0.18" />
            <stop offset="100%" stopColor={palette.terracotta} stopOpacity="0" />
          </linearGradient>

          <linearGradient id="archPlaneLeft" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={palette.cream} stopOpacity="0.85" />
            <stop offset="100%" stopColor={palette.sand} stopOpacity="0.55" />
          </linearGradient>

          <linearGradient id="archTerracotta" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.terracotta} stopOpacity="0.52" />
            <stop offset="100%" stopColor={palette.taupe} stopOpacity="0.42" />
          </linearGradient>

          <linearGradient id="archShadow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.shadow} stopOpacity="0.24" />
            <stop offset="100%" stopColor={palette.shadow} stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {/* Soft diagonal morning light wash */}
        <polygon points="0,0 760,0 440,760 0,760" fill="url(#archSunWash)" />

        {/* Architectural curved plaster alcove on right */}
        <path
          d="M720 760 L720 340 C720 185 845 60 1000 60 C1155 60 1280 185 1280 340 L1280 760 Z"
          fill="url(#archTerracotta)"
        />

        {/* Nested warm inner arch */}
        <path
          d="M780 760 L780 365 C780 245 878 148 1000 148 C1122 148 1220 245 1220 365 L1220 760 Z"
          fill={palette.cream}
          opacity="0.42"
        />

        {/* Left stepped architectural plinth */}
        <path
          d="M-40 520 L480 410 L480 760 L-40 760 Z"
          fill="url(#archPlaneLeft)"
        />

        {/* Subtle warm taupe cast shadow across floor plane */}
        <polygon points="240,760 720,475 1200,595 1200,760" fill="url(#archShadow)" />

        {/* Minimal crisp architectural shadow line */}
        <line
          x1="480"
          y1="410"
          x2="480"
          y2="760"
          stroke={palette.shadow}
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  )
}

function DesktopCanvas({ onOpenResume, renderApp }) {
  const { windows, wallpaperId, blurAll } = useWindowManager()
  const workspaceRef = useRef(null)
  const [bounds, setBounds] = useState({ width: 1080, height: 640 })

  useEffect(() => {
    const node = workspaceRef.current
    if (!node) return undefined

    const update = () => {
      const rect = node.getBoundingClientRect()
      setBounds({ width: rect.width, height: rect.height })
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const getBounds = useCallback(() => {
    const node = workspaceRef.current
    if (!node) return bounds
    const rect = node.getBoundingClientRect()
    return { width: rect.width, height: rect.height }
  }, [bounds])

  const wallpaper = getWallpaperById(wallpaperId)

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#efe6da] text-stone-900">
      <ArchitecturalWallpaper wallpaper={wallpaper} />

      {/* Top macOS Menu Bar */}
      <MenuBar onOpenResume={onOpenResume} getBounds={getBounds} />

      {/* Workspace directly below Menu Bar (y = 0 starts below Menu Bar) */}
      <div
        ref={workspaceRef}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            blurAll()
          }
        }}
        className="relative flex-1 overflow-hidden"
      >
        <DesktopIcons onOpenResume={onOpenResume} getBounds={getBounds} />

        {/* Window Stack */}
        <AnimatePresence>
          {windows.map((win) => (
            <WindowFrame key={win.id} win={win} getBounds={getBounds}>
              {renderApp ? renderApp(win) : null}
            </WindowFrame>
          ))}
        </AnimatePresence>

        {/* Bottom Floating Frosted Dock */}
        <Dock getBounds={getBounds} />
      </div>
    </div>
  )
}

export default function DesktopShell({ onOpenResume, renderApp }) {
  return (
    <WindowProvider>
      <DesktopCanvas onOpenResume={onOpenResume} renderApp={renderApp} />
    </WindowProvider>
  )
}
