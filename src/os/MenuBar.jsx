import { useEffect, useRef, useState } from 'react'
import { BatteryMedium, Check, SlidersHorizontal, Wifi } from 'lucide-react'
import { wallpapers } from '../data/wallpapers'
import { useWindowManager } from './WindowContext'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function formatMenuBarDate(date) {
  const day = DAYS[date.getDay()]
  const dayNum = date.getDate()
  const month = MONTHS[date.getMonth()]
  const rawHours = date.getHours()
  const hours = rawHours % 12 || 12
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const meridiem = rawHours >= 12 ? 'pm' : 'am'
  return `${day} ${dayNum} ${month} ${hours}:${minutes} ${meridiem}`
}

const MENU_ITEMS = ['File', 'Edit', 'View', 'Window', 'Help']

export default function MenuBar({ getBounds }) {
  const {
    windows,
    activeWindow,
    dockMagnification,
    wallpaperId,
    openApp,
    closeWindow,
    focusWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    setDockMagnification,
    setWallpaper,
  } = useWindowManager()

  const [openMenu, setOpenMenu] = useState(null)
  const [clockLabel, setClockLabel] = useState(() => formatMenuBarDate(new Date()))
  const barRef = useRef(null)

  useEffect(() => {
    const updateClock = () => setClockLabel(formatMenuBarDate(new Date()))
    const interval = window.setInterval(updateClock, 15000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!openMenu) return undefined
    const handleOutside = (event) => {
      if (barRef.current && !barRef.current.contains(event.target)) {
        setOpenMenu(null)
      }
    }
    window.addEventListener('pointerdown', handleOutside)
    return () => window.removeEventListener('pointerdown', handleOutside)
  }, [openMenu])

  const activeAppName = activeWindow?.appName || 'Finder'

  const runAndClose = (fn) => {
    setOpenMenu(null)
    fn()
  }

  return (
    <header
      ref={barRef}
      className="relative z-50 flex h-7 shrink-0 items-center justify-between border-b border-stone-900/[0.07] bg-white/65 px-3 text-[12px] text-stone-900 backdrop-blur-xl select-none"
    >
      {/* Left: Minimal emblem + Bold active app + Menu items */}
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={() =>
            setOpenMenu((prev) => (prev === 'emblem' ? null : 'emblem'))
          }
          aria-label="System menu"
          className={`flex h-5 w-6 cursor-pointer items-center justify-center rounded transition-colors ${
            openMenu === 'emblem' ? 'bg-stone-900/10' : 'hover:bg-stone-900/[0.06]'
          }`}
        >
          {/* Minimal architectural arch emblem */}
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 text-stone-900"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.25 13V7.6C3.25 4.95 5.38 2.8 8 2.8C10.62 2.8 12.75 4.95 12.75 7.6V13"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
            <circle cx="8" cy="8.2" r="1.5" fill="currentColor" />
          </svg>
        </button>

        {/* Active App Name (bold, defaults to Finder) */}
        <span className="px-2 font-semibold tracking-[-0.01em] text-stone-950">
          {activeAppName}
        </span>

        {/* Top Menu Items */}
        <nav aria-label="Application menu" className="hidden items-center sm:flex">
          {MENU_ITEMS.map((item) => {
            const isOpen = openMenu === item
            return (
              <div key={item} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu(isOpen ? null : item)}
                  onMouseEnter={() => {
                    if (openMenu && openMenu !== item) setOpenMenu(item)
                  }}
                  className={`cursor-pointer rounded px-2 py-0.5 text-[12px] font-normal text-stone-800 transition-colors ${
                    isOpen ? 'bg-stone-900/10 text-stone-950' : 'hover:bg-stone-900/[0.06]'
                  }`}
                >
                  {item}
                </button>

                {isOpen && (
                  <div className="absolute top-[25px] left-0 z-50 min-w-[196px] rounded-xl border border-stone-900/10 bg-white/92 p-1 text-[12px] text-stone-800 shadow-[0_14px_34px_rgba(32,22,14,0.16)] backdrop-blur-2xl">
                    {item === 'File' && (
                      <>
                        <MenuAction
                          label="New Finder Window"
                          onClick={() =>
                            runAndClose(() => openApp('finder', getBounds()))
                          }
                        />
                        <MenuAction
                          label="Open Resume..."
                          onClick={() =>
                            runAndClose(() => openApp('preview', getBounds()))
                          }
                        />
                        <MenuDivider />
                        <MenuAction
                          label="Close Window"
                          disabled={!activeWindow}
                          onClick={() =>
                            runAndClose(
                              () => activeWindow && closeWindow(activeWindow.id),
                            )
                          }
                        />
                      </>
                    )}

                    {item === 'Edit' && (
                      <>
                        <MenuAction label="Undo" disabled />
                        <MenuAction label="Redo" disabled />
                        <MenuDivider />
                        <MenuAction label="Cut" disabled />
                        <MenuAction label="Copy" disabled />
                        <MenuAction label="Paste" disabled />
                      </>
                    )}

                    {item === 'View' && (
                      <>
                        <MenuAction
                          label="Dock Magnification"
                          checked={dockMagnification}
                          onClick={() =>
                            runAndClose(() =>
                              setDockMagnification(!dockMagnification),
                            )
                          }
                        />
                        <MenuDivider />
                        <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-stone-400">
                          Wallpaper
                        </div>
                        {wallpapers.map((wp) => (
                          <MenuAction
                            key={wp.id}
                            label={wp.name}
                            checked={wp.id === wallpaperId}
                            onClick={() => runAndClose(() => setWallpaper(wp.id))}
                          />
                        ))}
                      </>
                    )}

                    {item === 'Window' && (
                      <>
                        <MenuAction
                          label="Minimize"
                          disabled={!activeWindow}
                          onClick={() =>
                            runAndClose(
                              () =>
                                activeWindow && minimizeWindow(activeWindow.id),
                            )
                          }
                        />
                        <MenuAction
                          label={
                            activeWindow?.isMaximized ? 'Restore Size' : 'Zoom'
                          }
                          disabled={!activeWindow}
                          onClick={() =>
                            runAndClose(
                              () =>
                                activeWindow &&
                                toggleMaximizeWindow(activeWindow.id),
                            )
                          }
                        />
                        {windows.length > 0 && (
                          <>
                            <MenuDivider />
                            {windows.map((win) => (
                              <MenuAction
                                key={win.id}
                                label={
                                  win.isMinimized
                                    ? `${win.title} (Minimized)`
                                    : win.title
                                }
                                checked={activeWindow?.id === win.id}
                                onClick={() =>
                                  runAndClose(() => focusWindow(win.id))
                                }
                              />
                            ))}
                          </>
                        )}
                      </>
                    )}

                    {item === 'Help' && (
                      <>
                        <MenuAction
                          label="About This Portfolio"
                          onClick={() =>
                            runAndClose(() =>
                              openApp('finder', getBounds(), { folderId: 'about' }),
                            )
                          }
                        />
                        <MenuAction
                          label="System Settings..."
                          onClick={() =>
                            runAndClose(() => openApp('settings', getBounds()))
                          }
                        />
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* System Emblem Dropdown */}
        {openMenu === 'emblem' && (
          <div className="absolute top-[29px] left-2.5 z-50 min-w-[190px] rounded-xl border border-stone-900/10 bg-white/92 p-1 text-[12px] text-stone-800 shadow-[0_14px_34px_rgba(32,22,14,0.16)] backdrop-blur-2xl">
            <MenuAction
              label="About This Portfolio"
              onClick={() =>
                runAndClose(() =>
                  openApp('finder', getBounds(), { folderId: 'about' }),
                )
              }
            />
            <MenuDivider />
            <MenuAction
              label="System Settings..."
              onClick={() => runAndClose(() => openApp('settings', getBounds()))}
            />
          </div>
        )}
      </div>

      {/* Right: Subtle system icons + live date/time */}
      <div className="flex items-center gap-3 text-stone-800">
        <div className="hidden items-center gap-2.5 text-stone-700 sm:flex">
          <Wifi className="h-3.5 w-3.5" strokeWidth={1.8} />
          <BatteryMedium className="h-3.5 w-3.5" strokeWidth={1.8} />
          <SlidersHorizontal className="h-3 w-3" strokeWidth={1.8} />
        </div>
        <time className="font-medium tracking-[-0.01em] text-stone-800 tabular-nums">
          {clockLabel}
        </time>
      </div>
    </header>
  )
}

function MenuAction({ label, onClick, disabled = false, checked = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1 text-left transition-colors ${
        disabled
          ? 'cursor-default text-stone-400'
          : 'cursor-pointer text-stone-800 hover:bg-stone-900/[0.07] hover:text-stone-950'
      }`}
    >
      <span className="truncate">{label}</span>
      {checked && <Check className="h-3 w-3 shrink-0 text-stone-700" />}
    </button>
  )
}

function MenuDivider() {
  return <div className="my-1 h-px bg-stone-900/[0.08]" />
}
