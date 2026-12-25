import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import {
  FileText,
  FolderOpen,
  Globe,
  PlayCircle,
  Settings,
  Terminal,
  Trash2,
} from 'lucide-react'
import { APP_REGISTRY, DOCK_MAIN_APPS, DOCK_UTILITY_APPS } from './appRegistry'
import { useWindowManager } from './WindowContext'

const DOCK_ICON_STYLES = {
  finder: {
    icon: FolderOpen,
    tile: 'from-[#eef6fb] to-[#cde3f2] border-[#b7d3e6] text-[#2c5d7c]',
  },
  browser: {
    icon: Globe,
    tile: 'from-[#fdf8f0] to-[#f1dfcb] border-[#e0c8ad] text-[#8d5939]',
  },
  notes: {
    icon: FileText,
    tile: 'from-[#fffdf7] to-[#f4e7c8] border-[#e2d0a8] text-[#846427]',
  },
  terminal: {
    icon: Terminal,
    tile: 'from-[#44403c] to-[#292524] border-[#57534e] text-[#f5f0e8]',
  },
  quicktime: {
    icon: PlayCircle,
    tile: 'from-[#fbf1ee] to-[#e9cbc2] border-[#d9b2a6] text-[#8f4a3c]',
  },
  settings: {
    icon: Settings,
    tile: 'from-[#f4f2ef] to-[#dcd7d0] border-[#cbc4bc] text-[#4c4742]',
  },
  preview: {
    icon: FileText,
    tile: 'from-[#ffffff] to-[#eee7dc] border-[#d9cfc0] text-[#8e5338]',
  },
  trash: {
    icon: Trash2,
    tile: 'from-[#f6f4f1] to-[#e0dbd4] border-[#cfc8bf] text-[#5c554e]',
  },
}

const BASE_SIZE = 44
const PEAK_SIZE = 60
const DISTANCE_RANGE = 115

function DockIcon({ appId, mouseX, magnification, isOpen, onLaunch }) {
  const ref = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  const distance = useTransform(mouseX, (val) => {
    if (!magnification || val === Infinity) return DISTANCE_RANGE
    const bounds = ref.current?.getBoundingClientRect()
    if (!bounds) return DISTANCE_RANGE
    return val - (bounds.x + bounds.width / 2)
  })

  const rawSize = useTransform(
    distance,
    [-DISTANCE_RANGE, 0, DISTANCE_RANGE],
    [BASE_SIZE, magnification ? PEAK_SIZE : BASE_SIZE, BASE_SIZE],
  )

  const size = useSpring(rawSize, {
    mass: 0.14,
    stiffness: 280,
    damping: 22,
  })

  const spec = APP_REGISTRY[appId]
  const style = DOCK_ICON_STYLES[appId] || DOCK_ICON_STYLES.finder
  const Icon = style.icon

  return (
    <div className="relative flex flex-col items-center">
      {/* Clean hover tooltip */}
      <motion.div
        initial={false}
        animate={{
          opacity: isHovered ? 1 : 0,
          y: isHovered ? -4 : 2,
          scale: isHovered ? 1 : 0.96,
        }}
        transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute -top-9 z-50 whitespace-nowrap rounded-md border border-stone-900/10 bg-white/92 px-2.5 py-0.5 text-[11px] font-medium text-stone-800 shadow-[0_6px_16px_rgba(32,22,14,0.14)] backdrop-blur-md"
      >
        {spec?.appName || appId}
      </motion.div>

      <motion.button
        ref={ref}
        type="button"
        aria-label={spec?.appName || appId}
        style={{ width: size, height: size }}
        whileTap={{ scale: 0.92 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          onLaunch(appId)
        }}
        className={`flex cursor-pointer items-center justify-center rounded-[13px] border bg-gradient-to-b shadow-[0_4px_10px_rgba(40,28,18,0.14),inset_0_1px_0_rgba(255,255,255,0.65)] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-800/40 ${
          !magnification && isHovered ? '-translate-y-0.5' : ''
        } ${style.tile}`}
      >
        <Icon className="h-[52%] w-[52%]" strokeWidth={1.85} />
      </motion.button>

      {/* Active-app indicator dot */}
      <span
        aria-hidden="true"
        className={`mt-1 h-1 w-1 rounded-full transition-opacity duration-150 ${
          isOpen ? 'bg-stone-800/75 opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}

export default function Dock({ getBounds }) {
  const { windows, dockMagnification, openApp } = useWindowManager()
  const mouseX = useMotionValue(Infinity)

  const openAppIds = new Set(windows.map((w) => w.appId))

  // Dynamically display non-pinned running apps (e.g., Preview) in the Dock so they can be restored when minimized
  const dynamicApps = windows
    .map((w) => w.appId)
    .filter(
      (appId) =>
        !DOCK_MAIN_APPS.includes(appId) && !DOCK_UTILITY_APPS.includes(appId),
    )

  const handleLaunch = (appId) => {
    openApp(appId, getBounds())
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-40 flex justify-center px-4 select-none">
      <motion.nav
        aria-label="Application Dock"
        onMouseMove={(event) => {
          if (dockMagnification) {
            mouseX.set(event.clientX)
          }
        }}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="pointer-events-auto flex items-end gap-2 rounded-2xl border border-white/65 bg-white/52 px-2.5 pt-2 pb-1.5 shadow-[0_14px_38px_rgba(46,32,20,0.18),0_2px_6px_rgba(46,32,20,0.08)] backdrop-blur-2xl"
      >
        {DOCK_MAIN_APPS.map((appId) => (
          <DockIcon
            key={appId}
            appId={appId}
            mouseX={mouseX}
            magnification={dockMagnification}
            isOpen={openAppIds.has(appId)}
            onLaunch={handleLaunch}
          />
        ))}

        {/* Subtle vertical divider */}
        <div
          aria-hidden="true"
          className="mx-0.5 mb-2.5 h-8 w-px shrink-0 bg-stone-900/14"
        />

        {dynamicApps.map((appId) => (
          <DockIcon
            key={appId}
            appId={appId}
            mouseX={mouseX}
            magnification={dockMagnification}
            isOpen
            onLaunch={handleLaunch}
          />
        ))}

        {DOCK_UTILITY_APPS.map((appId) => (
          <DockIcon
            key={appId}
            appId={appId}
            mouseX={mouseX}
            magnification={dockMagnification}
            isOpen={openAppIds.has(appId)}
            onLaunch={handleLaunch}
          />
        ))}
      </motion.nav>
    </div>
  )
}
