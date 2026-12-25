import { useEffect, useRef, useState } from 'react'
import { BookOpen, FileText, Printer } from 'lucide-react'
import ResumeDocument from './ResumeDocument'

const ZOOM_LEVELS = [75, 100, 125]
const BASE_SHEET_WIDTH = 794
const BASE_SHEET_HEIGHT = 1123

export default function PreviewApp() {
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

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#e6e2dc] text-stone-800">
      {/* Authentic Light-Mode macOS Preview Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-stone-900/[0.08] bg-[#f4f2ee] px-3.5 py-2 select-none">
        {/* Left: Page indicator */}
        <div className="hidden items-center gap-1.5 text-[11.5px] text-stone-500 sm:flex">
          <FileText className="h-3.5 w-3.5 text-[#8e5338]" />
          <span className="font-medium text-stone-700">1 of 1</span>
        </div>

        {/* Center: Zoom Controls (75%, 100%, 125%) + Fit Page vs Reading View */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View mode switch */}
          <div
            role="group"
            aria-label="Preview layout mode"
            className="flex items-center rounded-lg border border-stone-900/10 bg-stone-900/[0.04] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode('fit')}
              aria-pressed={viewMode === 'fit'}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 ${
                viewMode === 'fit'
                  ? 'bg-white text-stone-950 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="h-3 w-3" />
              <span>Fit Page</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('reading')}
              aria-pressed={viewMode === 'reading'}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 ${
                viewMode === 'reading'
                  ? 'bg-white text-stone-950 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <BookOpen className="h-3 w-3" />
              <span>Reading View</span>
            </button>
          </div>

          {/* Zoom segmented control (75%, 100%, 125%) */}
          <div
            role="group"
            aria-label="Zoom level"
            className="flex items-center rounded-lg border border-stone-900/10 bg-stone-900/[0.04] p-0.5"
          >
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
                  className={`cursor-pointer rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 ${
                    isSelected
                      ? 'bg-white text-stone-950 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {level}%
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: Print / Save PDF */}
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-900/12 bg-white px-2.5 py-1 text-[11.5px] font-medium text-stone-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:bg-[#faf8f4] hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50"
        >
          <Printer className="h-3.5 w-3.5 text-stone-600" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Scrollable Warm-Grey Preview Canvas */}
      <div
        ref={canvasRef}
        className="flex-1 overflow-auto bg-[#e6e2dc] px-4 py-6 sm:px-6"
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
                className="rounded-[3px] bg-[#fcfaf6] shadow-[0_10px_32px_rgba(28,20,14,0.16),0_2px_6px_rgba(28,20,14,0.08)] ring-1 ring-stone-900/10"
              >
                <ResumeDocument compact />
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-xl bg-[#fcfaf6] shadow-[0_10px_28px_rgba(28,20,14,0.12)] ring-1 ring-stone-900/8">
            <ResumeDocument />
          </div>
        )}
      </div>
    </div>
  )
}
