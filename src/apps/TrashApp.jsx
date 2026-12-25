import { useState } from 'react'
import {
  Archive,
  FileCode,
  FileSliders,
  FileText,
  Trash2,
} from 'lucide-react'
import { trashItems } from '../data/trashItems'

const TRASH_ICONS = {
  Archive,
  FileCode,
  FileText,
  FileSliders,
}

export default function TrashApp() {
  const [selectedId, setSelectedId] = useState(trashItems[0]?.id || null)
  const [cheekyNotice, setCheekyNotice] = useState(false)

  const selectedItem =
    trashItems.find((item) => item.id === selectedId) || null

  const handleEmptyAttempt = () => {
    setCheekyNotice(true)
    window.setTimeout(() => setCheekyNotice(false), 3200)
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white text-stone-800 select-none">
      {/* Finder-style Trash Header Bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-900/[0.07] bg-[#f7f5f1] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <Trash2 className="h-3.5 w-3.5 text-stone-500" strokeWidth={1.8} />
          <span className="font-medium text-stone-800">Trash</span>
          <span className="text-stone-400">· {trashItems.length} items</span>
        </div>

        <button
          type="button"
          aria-disabled="true"
          onClick={handleEmptyAttempt}
          title="Protected by sentimental value"
          className="cursor-not-allowed rounded-lg border border-stone-200/90 bg-white/70 px-3 py-1 text-[11.5px] font-medium text-stone-400 transition hover:border-stone-300 hover:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-300"
        >
          Empty Trash
        </button>
      </div>

      {/* Cheeky inline notice when someone tries Empty Trash */}
      {cheekyNotice && (
        <div className="shrink-0 border-b border-amber-200/70 bg-[#fbf6ee] px-4 py-1.5 text-[11.5px] text-[#8c5a3c]">
          Empty Trash is disabled — these artifacts are protected by sentimental value.
        </div>
      )}

      {/* Discarded Artifact List */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-1">
          {trashItems.map((item) => {
            const Icon = TRASH_ICONS[item.icon] || FileText
            const isSelected = item.id === selectedId

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 ${
                  isSelected
                    ? 'bg-[#efe6d8]/85 text-stone-950'
                    : 'text-stone-700 hover:bg-stone-900/[0.04]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                      isSelected
                        ? 'border-[#d6bba7] bg-white text-[#9a5b3f]'
                        : 'border-stone-200/80 bg-[#faf8f5] text-stone-500'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium text-stone-900">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-stone-500">{item.kind}</div>
                  </div>
                </div>

                <div className="shrink-0 text-right font-mono text-[10.5px] text-stone-400">
                  <div>{item.size}</div>
                  <div>{item.deletedAt}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Witty One-Line Preview Drawer */}
      <div className="shrink-0 border-t border-stone-900/[0.07] bg-[#faf8f4] px-4 py-3 select-text">
        {selectedItem ? (
          <div>
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold tracking-wider text-stone-400 uppercase">
              <span>Quick Preview · {selectedItem.name}</span>
              <span className="font-mono font-normal normal-case text-stone-400">
                {selectedItem.size}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-700">
              {selectedItem.oneLiner}
            </p>
            <p className="mt-1 font-mono text-[10.5px] text-stone-400">
              {selectedItem.snippet}
            </p>
          </div>
        ) : (
          <p className="text-xs text-stone-400">
            Select a discarded artifact to inspect its history.
          </p>
        )}
      </div>
    </div>
  )
}
