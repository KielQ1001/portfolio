import { useState } from 'react'
import {
  Archive,
  ChevronRight,
  FileCode,
  FileSliders,
  FileText,
  Monitor,
  Trash2,
} from 'lucide-react'
import { trashItems } from '../data/trashItems'
import { OS_ICONS } from '../os/osIcons'

const ITEM_ICONS = {
  Archive,
  FileCode,
  FileText,
  FileSliders,
}

export default function RecycleBinApp() {
  const [selectedId, setSelectedId] = useState(trashItems[0]?.id || null)
  const [cheekyNotice, setCheekyNotice] = useState(false)

  const selectedItem =
    trashItems.find((item) => item.id === selectedId) || null

  const handleEmptyAttempt = () => {
    setCheekyNotice(true)
    window.setTimeout(() => setCheekyNotice(false), 3200)
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#191919] text-zinc-100 select-none">
      {/* Breadcrumb Bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#242424] px-3 py-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1 rounded-[5px] border border-white/[0.08] bg-[#2c2c2c] px-2.5 py-1 text-[11.5px] text-zinc-200">
          <Monitor className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <ChevronRight className="h-3 w-3 shrink-0 text-zinc-500" />
          <span className="text-zinc-400">Desktop</span>
          <ChevronRight className="h-3 w-3 shrink-0 text-zinc-500" />
          <img
            src={OS_ICONS.recycle}
            alt=""
            draggable={false}
            className="h-3.5 w-3.5 shrink-0 object-contain brightness-0 invert opacity-90"
          />
          <span className="font-medium text-white">Recycle Bin</span>
        </div>

        <button
          type="button"
          aria-disabled="true"
          onClick={handleEmptyAttempt}
          title="Protected by sentimental value"
          className="inline-flex shrink-0 cursor-not-allowed items-center gap-1.5 rounded-[5px] border border-white/10 bg-white/[0.04] px-3 py-1 text-[11.5px] font-medium text-zinc-400 transition hover:border-white/20 hover:text-zinc-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Empty Recycle Bin</span>
        </button>
      </div>

      {/* Cheeky inline notice when someone clicks Empty Recycle Bin */}
      {cheekyNotice && (
        <div className="shrink-0 border-b border-amber-400/20 bg-amber-500/10 px-4 py-1.5 text-[11.5px] text-amber-200">
          Empty Recycle Bin is disabled — these artifacts are protected by sentimental value.
        </div>
      )}

      {/* Windows 11 Details Table */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-12 border-b border-white/[0.07] px-3 py-1.5 text-[11px] font-medium text-zinc-400">
          <span className="col-span-6">Name</span>
          <span className="col-span-3">Type</span>
          <span className="col-span-3 text-right">Size · Deleted</span>
        </div>

        <div className="mt-1 space-y-0.5">
          {trashItems.map((item) => {
            const Icon = ITEM_ICONS[item.icon] || FileText
            const isSelected = item.id === selectedId

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`grid w-full cursor-pointer grid-cols-12 items-center rounded-[5px] px-3 py-2 text-left text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#60cdff]/50 ${
                  isSelected
                    ? 'bg-[#60cdff]/15 text-white'
                    : 'text-zinc-200 hover:bg-white/[0.06]'
                }`}
              >
                <span className="col-span-6 flex min-w-0 items-center gap-2.5 pr-2">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? 'text-[#60cdff]' : 'text-zinc-400'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span className="truncate font-medium">{item.name}</span>
                </span>
                <span className="col-span-3 truncate text-[11px] text-zinc-400">
                  {item.kind}
                </span>
                <span className="col-span-3 truncate text-right font-mono text-[10.5px] text-zinc-400">
                  {item.size} · {item.deletedAt}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Details Preview Pane */}
      <div className="shrink-0 border-t border-white/[0.07] bg-[#202020] px-4 py-3 select-text">
        {selectedItem ? (
          <div>
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold tracking-wider text-[#60cdff] uppercase">
              <span>Details · {selectedItem.name}</span>
              <span className="font-mono font-normal normal-case text-zinc-400">
                {selectedItem.size}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-200">
              {selectedItem.oneLiner}
            </p>
            <p className="mt-1 font-mono text-[10.5px] text-zinc-400">
              {selectedItem.snippet}
            </p>
          </div>
        ) : (
          <p className="text-xs text-zinc-500">
            Select an item to view details.
          </p>
        )}
      </div>

      {/* Status Bar */}
      <footer className="flex h-6 shrink-0 items-center justify-between border-t border-white/[0.06] bg-[#1c1c1c] px-3 text-[11px] text-zinc-400">
        <span>{trashItems.length} items</span>
        <span>Recycle Bin</span>
      </footer>
    </div>
  )
}
