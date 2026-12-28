import { useState } from 'react'
import { APP_REGISTRY } from './appRegistry'
import { useWindowManager } from './WindowContext'

const DESKTOP_SHORTCUTS = [
  { id: 'explorer', appId: 'explorer', label: 'File Explorer' },
  { id: 'chrome', appId: 'chrome', label: 'Google Chrome' },
  { id: 'notepad', appId: 'notepad', label: 'Notepad' },
  { id: 'powershell', appId: 'powershell', label: 'PowerShell' },
  { id: 'pdf', appId: 'pdf', label: 'Resume.pdf' },
  { id: 'recycle', appId: 'recycle', label: 'Recycle Bin' },
]

export default function DesktopIcons({ getBounds, onDesktopAction }) {
  const { openApp } = useWindowManager()
  const [selectedId, setSelectedId] = useState(null)

  const handleLaunch = (item) => {
    setSelectedId(item.id)
    onDesktopAction?.()
    openApp(item.appId, getBounds(), item.launchParams)
  }

  return (
    <div
      aria-label="Desktop shortcuts"
      className="pointer-events-auto absolute top-3.5 left-3 z-10 flex flex-col gap-2 select-none"
    >
      {DESKTOP_SHORTCUTS.map((item) => {
        const spec = APP_REGISTRY[item.appId]
        if (!spec) return null
        const isSelected = selectedId === item.id

        return (
          <button
            key={item.id}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              handleLaunch(item)
            }}
            onDoubleClick={(event) => {
              event.stopPropagation()
              handleLaunch(item)
            }}
            className={`group flex w-[76px] cursor-pointer flex-col items-center gap-1 rounded-[5px] border px-1.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 ${
              isSelected
                ? 'border-white/30 bg-white/18 backdrop-blur-[2px]'
                : 'border-transparent hover:border-white/18 hover:bg-white/12'
            }`}
          >
            <img
              src={spec.icon}
              alt=""
              draggable={false}
              className={`h-9 w-9 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:scale-[1.04] group-active:scale-[0.96] ${
                spec.iconInvertOnDark ? 'brightness-0 invert opacity-95' : ''
              }`}
            />
            <span className="line-clamp-2 text-center text-[11px] leading-[1.2] font-normal text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.85),0_0_6px_rgba(0,0,0,0.55)]">
              {item.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
