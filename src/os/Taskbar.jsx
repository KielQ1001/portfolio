import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BatteryFull, ChevronRight, Search, Volume2, Wifi } from 'lucide-react'
import { filesystemFolders } from '../data/filesystem'
import {
  APP_REGISTRY,
  START_PINNED_APPS,
  TASKBAR_PINNED_APPS,
} from './appRegistry'
import { OS_ICONS } from './osIcons'
import { useWindowManager } from './WindowContext'

function formatClock(date) {
  const time = date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
  const day = date.toLocaleDateString([], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  return { time, day }
}

export default function Taskbar({ getBounds, startOpen, onToggleStart, onCloseStart }) {
  const { windows, activeWindowId, openApp, minimizeWindow } = useWindowManager()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(interval)
  }, [])

  const { time, day } = formatClock(now)

  const windowByApp = new Map(windows.map((w) => [w.appId, w]))

  // Include any open non-pinned apps (e.g., Resume.pdf or Recycle Bin) right on the centered taskbar
  const extraRunningApps = windows
    .map((w) => w.appId)
    .filter((id) => !TASKBAR_PINNED_APPS.includes(id))

  const taskbarApps = [...TASKBAR_PINNED_APPS, ...extraRunningApps]

  const handleTaskbarClick = (appId) => {
    onCloseStart?.()
    const win = windowByApp.get(appId)
    if (win && !win.isMinimized && activeWindowId === win.id) {
      minimizeWindow(win.id)
      return
    }
    openApp(appId, getBounds())
  }

  const handleStartLaunch = (appId, launchParams) => {
    onCloseStart?.()
    openApp(appId, getBounds(), launchParams)
  }

  return (
    <>
      {/* Windows 11 Translucent Mica Start Menu */}
      <AnimatePresence>
        {startOpen && (
          <motion.div
            role="dialog"
            aria-label="Start menu"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            className="absolute bottom-13 left-1/2 z-50 w-[440px] max-w-[calc(100%-24px)] -translate-x-1/2 overflow-hidden rounded-xl border border-white/15 bg-[#1e222b]/90 text-zinc-100 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl select-none"
          >
            <div className="p-5 pb-4">
              {/* Decorative Windows 11 Search Pill -> Opens PowerShell Q&A */}
              <button
                type="button"
                onClick={() => handleStartLaunch('powershell')}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-full border border-white/12 bg-black/30 px-3.5 py-2 text-left text-xs text-zinc-400 transition hover:border-white/20 hover:bg-black/40 hover:text-zinc-200"
              >
                <Search className="h-3.5 w-3.5 text-[#60cdff]" />
                <span>Ask PowerShell about Kiel&apos;s skills, projects, or experience...</span>
              </button>

              {/* Pinned Apps */}
              <div className="mt-4">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <span className="text-[11.5px] font-semibold text-zinc-200">
                    Pinned
                  </span>
                  <span className="text-[10.5px] text-zinc-400">
                    Windows 11 Portfolio
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {START_PINNED_APPS.map((appId) => {
                    const spec = APP_REGISTRY[appId]
                    if (!spec) return null
                    return (
                      <button
                        key={appId}
                        type="button"
                        onClick={() => handleStartLaunch(appId)}
                        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg px-2 py-2.5 text-center transition hover:bg-white/[0.08] active:scale-[0.97]"
                      >
                        <img
                          src={spec.icon}
                          alt=""
                          draggable={false}
                          className={`h-7 w-7 object-contain ${
                            spec.iconInvertOnDark ? 'brightness-0 invert opacity-90' : ''
                          }`}
                        />
                        <span className="w-full truncate text-[10.5px] text-zinc-200">
                          {spec.appName}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Recommended / Quick Portfolio Folders */}
              <div className="mt-4 border-t border-white/[0.08] pt-3.5">
                <div className="mb-2 px-1 text-[11.5px] font-semibold text-zinc-200">
                  Portfolio Folders
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {filesystemFolders.map((folder) => (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() =>
                        handleStartLaunch('explorer', { folderId: folder.id })
                      }
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/[0.08]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={OS_ICONS.folder}
                          alt=""
                          draggable={false}
                          className="h-5 w-5 shrink-0 object-contain"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-[11.5px] font-medium text-zinc-100">
                            {folder.name}
                          </span>
                          <span className="block text-[10px] text-zinc-400">
                            {folder.files.length} files
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Start Menu Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-black/25 px-5 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0078d4] text-[10.5px] font-semibold text-white">
                  KQ
                </div>
                <span className="text-xs font-medium text-zinc-200">
                  Kiel Quinn
                </span>
              </div>
              <span className="text-[10.5px] text-zinc-400">
                MSI · Windows 11 Pro
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Windows 11 Translucent Mica Taskbar */}
      <footer
        aria-label="Windows 11 Taskbar"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
        className="relative z-40 flex h-11 shrink-0 items-center justify-between border-t border-white/12 bg-[#1a1d24]/82 px-3 text-zinc-100 backdrop-blur-2xl select-none"
      >
        {/* Left balance spacer */}
        <div className="hidden w-28 sm:block" aria-hidden="true" />

        {/* Centered Start Button + App Icons */}
        <nav
          aria-label="Taskbar applications"
          className="flex items-center gap-1"
        >
          {/* Windows 11 Start Button */}
          <button
            type="button"
            aria-label="Start"
            aria-expanded={startOpen}
            title="Start"
            onClick={onToggleStart}
            className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 ${
              startOpen ? 'bg-white/14' : 'hover:bg-white/[0.09]'
            }`}
          >
            <img
              src={OS_ICONS.start}
              alt="Start"
              draggable={false}
              className="h-5 w-5 object-contain transition-transform duration-150 group-active:scale-90"
            />
          </button>

          {taskbarApps.map((appId) => {
            const spec = APP_REGISTRY[appId]
            if (!spec) return null
            const win = windowByApp.get(appId)
            const isOpen = Boolean(win)
            const isFocused = Boolean(win && !win.isMinimized && activeWindowId === win.id)

            return (
              <button
                key={appId}
                type="button"
                aria-label={spec.appName}
                title={spec.appName}
                onClick={() => handleTaskbarClick(appId)}
                className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 ${
                  isFocused
                    ? 'bg-white/14'
                    : isOpen
                      ? 'bg-white/[0.05] hover:bg-white/[0.1]'
                      : 'hover:bg-white/[0.09]'
                }`}
              >
                <img
                  src={spec.icon}
                  alt=""
                  draggable={false}
                  className={`h-5 w-5 object-contain transition-transform duration-150 group-active:scale-90 ${
                    spec.iconInvertOnDark ? 'brightness-0 invert opacity-90' : ''
                  }`}
                />

                {/* Authentic Windows 11 bottom pill indicator */}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0.5 rounded-full transition-all duration-150 ${
                    isFocused
                      ? 'h-[3px] w-4 bg-[#60cdff]'
                      : isOpen
                        ? 'h-[3px] w-1.5 bg-zinc-400'
                        : 'h-[3px] w-0 opacity-0'
                  }`}
                />
              </button>
            )
          })}
        </nav>

        {/* Right-Hand System Tray (Wi-Fi, Volume, Battery + Clock/Date) */}
        <div className="flex items-center gap-2.5 text-zinc-200">
          <div
            className="hidden items-center gap-2 rounded-md px-2 py-1 text-zinc-300 transition hover:bg-white/[0.08] sm:flex"
            aria-label="System status"
          >
            <Wifi className="h-3.5 w-3.5" strokeWidth={1.8} />
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.8} />
            <BatteryFull className="h-3.5 w-3.5" strokeWidth={1.8} />
          </div>

          <div className="flex flex-col items-end rounded-md px-2 py-0.5 leading-tight transition hover:bg-white/[0.08]">
            <span className="text-[11px] font-normal text-zinc-100 tabular-nums">
              {time}
            </span>
            <span className="text-[10px] text-zinc-300 tabular-nums">
              {day}
            </span>
          </div>
        </div>
      </footer>
    </>
  )
}
