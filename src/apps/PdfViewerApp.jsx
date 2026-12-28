import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  FileText,
  Minus,
  Plus,
  Printer,
} from 'lucide-react'
import { OS_ICONS } from '../os/osIcons'
import ResumeDocument from './ResumeDocument'

const ZOOM_LEVELS = [75, 100, 125]
const BASE_SHEET_WIDTH = 794
const BASE_SHEET_HEIGHT = 1123

export default function PdfViewerApp() {
  const [viewMode, setViewMode] = useState('fit') // 'fit' | 'reading'
  const [zoomPercent, setZoomPercent] = useState(100)
  const canvasRef = useRef(null)
  const [fitScale, setFitScale] = useState(0.76)

  useEffect(() => {
    const el = canvasRef.current
    if (!el) return undefined

    const update = () => {
      const rect = el.getBoundingClientRect()
      const availW = Math.max(280, rect.width - 48)
      const next = Math.min(1, availW / BASE_SHEET_WIDTH)
      setFitScale(next)
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const effectiveScale =
    viewMode === 'fit' ? fitScale * (zoomPercent / 100) : 1

  const stepZoom = (delta) => {
    setViewMode('fit')
    setZoomPercent((prev) => {
      const idx = ZOOM_LEVELS.indexOf(prev)
      if (idx === -1) return 100
      return ZOOM_LEVELS[Math.max(0, Math.min(ZOOM_LEVELS.length - 1, idx + delta))]
    })
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#3a3a3a] text-zinc-100">
      {/* Windows 11 Edge-Style Dark PDF Utility Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#2b2b2b] px-3.5 py-2 select-none">
        {/* Left: PDF Icon + Page Indicator */}
        <div className="flex items-center gap-2 text-[11.5px] text-zinc-300">
          <img
            src={OS_ICONS.pdf}
            alt=""
            draggable={false}
            className="h-4 w-4 object-contain"
          />
          <span className="hidden font-medium text-zinc-100 sm:inline">
            Kiel_Quinn_Resume.pdf
          </span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10.5px] text-zinc-200">
            1 / 1
          </span>
        </div>

        {/* Center: Zoom Controls & Fit-to-Width vs Reading View */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-white/10 bg-black/25 p-0.5">
            <button
              type="button"
              onClick={() => stepZoom(-1)}
              aria-label="Zoom out"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              <Minus className="h-3 w-3" />
            </button>
            {ZOOM_LEVELS.map((level) => {
              const isSelected = viewMode === 'fit' && zoomPercent === level
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setViewMode('fit')
                    setZoomPercent(level)
                  }}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#0078d4] text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {level}%
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => stepZoom(1)}
              aria-label="Zoom in"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div
            role="group"
            aria-label="PDF layout mode"
            className="flex items-center rounded-md border border-white/10 bg-black/25 p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode('fit')}
              aria-pressed={viewMode === 'fit'}
              className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                viewMode === 'fit'
                  ? 'bg-white/15 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <FileText className="h-3 w-3" />
              <span>Fit width</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('reading')}
              aria-pressed={viewMode === 'reading'}
              className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                viewMode === 'reading'
                  ? 'bg-white/15 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <BookOpen className="h-3 w-3" />
              <span>Reading</span>
            </button>
          </div>
        </div>

        {/* Right: Print / Save PDF */}
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#0078d4] px-3 py-1 text-[11.5px] font-medium text-white transition hover:bg-[#1a86d9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60cdff]"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Neutral Dark-Grey PDF Viewport Canvas */}
      <div
        ref={canvasRef}
        className="flex-1 overflow-auto bg-[#3a3a3a] px-4 py-6 sm:px-6"
      >
        {viewMode === 'fit' ? (
          <div className="flex min-w-full justify-center">
            <div
              style={{
                width: Math.round(BASE_SHEET_WIDTH * effectiveScale),
                height: Math.round(BASE_SHEET_HEIGHT * effectiveScale),
              }}
              className="relative shrink-0"
            >
              <div
                style={{
                  width: BASE_SHEET_WIDTH,
                  minHeight: BASE_SHEET_HEIGHT,
                  transform: `scale(${effectiveScale})`,
                  transformOrigin: 'top left',
                }}
                className="rounded-[2px] bg-white shadow-[0_14px_38px_rgba(0,0,0,0.45)]"
              >
                <ResumeDocument compact />
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-lg bg-white shadow-[0_12px_32px_rgba(0,0,0,0.38)]">
            <ResumeDocument />
          </div>
        )}
      </div>
    </div>
  )
}
