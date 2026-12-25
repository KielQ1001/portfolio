import { FileText, Info, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useWindowManager } from './WindowContext'

const DESKTOP_ITEMS = [
  {
    id: 'resume',
    label: 'Resume',
    kind: 'modal',
  },
  {
    id: 'about',
    label: 'About',
    kind: 'window',
    appId: 'finder',
    launchParams: { folderId: 'about' },
  },
  {
    id: 'trash',
    label: 'Trash',
    kind: 'window',
    appId: 'trash',
  },
]

function DesktopGlyph({ id }) {
  if (id === 'resume') {
    return (
      <div className="relative flex h-12 w-10 flex-col items-center justify-center rounded-lg border border-stone-900/10 bg-gradient-to-b from-white to-[#f6f1ea] shadow-[0_6px_14px_rgba(45,32,20,0.18)]">
        <div className="absolute top-0 right-0 h-3 w-3 rounded-bl bg-stone-200/80" />
        <FileText className="h-5 w-5 text-stone-700" strokeWidth={1.7} />
        <div className="mt-1 h-[2px] w-5 rounded-full bg-stone-300" />
      </div>
    )
  }

  if (id === 'about') {
    return (
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/75 bg-gradient-to-b from-[#faf6f0] to-[#e9dccb] shadow-[0_6px_14px_rgba(45,32,20,0.18)]">
        <Info className="h-5 w-5 text-[#9a6349]" strokeWidth={1.85} />
      </div>
    )
  }

  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/70 bg-gradient-to-b from-[#f5f3f0] to-[#ddd6cc] shadow-[0_6px_14px_rgba(45,32,20,0.18)]">
      <Trash2 className="h-5 w-5 text-stone-600" strokeWidth={1.75} />
    </div>
  )
}

export default function DesktopIcons({ onOpenResume, getBounds }) {
  const { openApp } = useWindowManager()
  const [selectedId, setSelectedId] = useState(null)

  const handleTrigger = (item) => {
    setSelectedId(item.id)
    if (item.kind === 'modal') {
      onOpenResume?.()
      return
    }
    openApp(item.appId, getBounds(), item.launchParams)
  }

  return (
    <div
      aria-label="Desktop icons"
      className="pointer-events-auto absolute top-4 right-4 z-10 flex flex-col items-center gap-3.5 select-none"
    >
      {DESKTOP_ITEMS.map((item) => {
        const isSelected = selectedId === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              handleTrigger(item)
            }}
            onDoubleClick={(event) => {
              event.stopPropagation()
              handleTrigger(item)
            }}
            className={`group flex w-[74px] cursor-pointer flex-col items-center gap-1.5 rounded-xl px-1.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
              isSelected
                ? 'bg-stone-900/12 backdrop-blur-[2px]'
                : 'hover:bg-white/15'
            }`}
          >
            <div className="transition-transform duration-150 group-hover:scale-[1.03] group-active:scale-[0.97]">
              <DesktopGlyph id={item.id} />
            </div>
            <span className="rounded px-1.5 py-0.5 text-[11px] leading-tight font-medium text-white [text-shadow:0_1px_3px_rgba(32,22,14,0.65)]">
              {item.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
