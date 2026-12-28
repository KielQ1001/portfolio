import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { getWallpaperById } from '../data/wallpapers'
import DesktopIcons from './DesktopIcons'
import Taskbar from './Taskbar'
import { WindowProvider, useWindowManager } from './WindowContext'
import WindowFrame from './WindowFrame'

function DesktopCanvas({ renderApp }) {
  const { windows, wallpaperId, blurAll } = useWindowManager()
  const workspaceRef = useRef(null)
  const [bounds, setBounds] = useState({ width: 1080, height: 620 })
  const [startOpen, setStartOpen] = useState(false)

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
    <div
      style={{ backgroundColor: wallpaper.fallbackBg || '#0b2247' }}
      className="relative flex h-full w-full flex-col overflow-hidden text-zinc-100"
    >
      {/* Stock Windows 11 Wallpaper */}
      <img
        src={wallpaper.imageUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
      />

      {/* Full-bleed Windows Desktop Workspace above Taskbar */}
      <div
        ref={workspaceRef}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) {
            blurAll()
            setStartOpen(false)
          }
        }}
        className="relative flex-1 overflow-hidden"
      >
        <DesktopIcons
          getBounds={getBounds}
          onDesktopAction={() => setStartOpen(false)}
        />

        {/* Window Stack */}
        <AnimatePresence>
          {windows.map((win) => (
            <WindowFrame key={win.id} win={win} getBounds={getBounds}>
              {(titleBar) => (renderApp ? renderApp(win, bounds, titleBar) : null)}
            </WindowFrame>
          ))}
        </AnimatePresence>
      </div>

      {/* Bottom Windows 11 Translucent Mica Taskbar + Start Menu */}
      <Taskbar
        getBounds={getBounds}
        startOpen={startOpen}
        onToggleStart={() => setStartOpen((prev) => !prev)}
        onCloseStart={() => setStartOpen(false)}
      />
    </div>
  )
}

export default function DesktopShell({ renderApp }) {
  return (
    <WindowProvider>
      <DesktopCanvas renderApp={renderApp} />
    </WindowProvider>
  )
}
