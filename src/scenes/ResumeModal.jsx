import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Globe,
  Mail,
  MapPin,
  Printer,
  X,
} from 'lucide-react'
import { resumeData } from '../data/resumeData'

const PAGE_WIDTH = 816
const PAGE_HEIGHT = 1056

function ResumeSheetContent({ compact = false }) {
  return (
    <article
      className={`text-left text-stone-900 ${
        compact ? 'px-10 py-9 text-[11.5px] leading-[1.45]' : 'p-6 text-sm leading-relaxed sm:p-10'
      }`}
    >
      {/* Header */}
      <header className="border-b-2 border-stone-900 pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1
              className={`font-bold tracking-tight text-stone-950 ${
                compact ? 'text-[26px] leading-tight' : 'text-3xl sm:text-4xl'
              }`}
            >
              {resumeData.name}
            </h1>
            <p
              className={`mt-0.5 font-medium text-amber-800 ${
                compact ? 'text-[13px]' : 'text-base'
              }`}
            >
              {resumeData.role}
            </p>
          </div>
          <div
            className={`flex flex-col items-start gap-0.5 text-stone-600 sm:items-end ${
              compact ? 'text-[10.5px]' : 'text-xs'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3 w-3 shrink-0" />
              {resumeData.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3 w-3 shrink-0" />
              {resumeData.contact.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3 w-3 shrink-0" />
              {resumeData.contact.website} · {resumeData.contact.github}
            </span>
          </div>
        </div>
      </header>

      {/* Summary */}
      <section className={compact ? 'mt-4' : 'mt-6'}>
        <h2
          className={`font-bold uppercase tracking-[0.14em] text-stone-500 ${
            compact ? 'text-[10px]' : 'text-xs'
          }`}
        >
          Profile
        </h2>
        <p className="mt-1.5 text-stone-700">{resumeData.summary}</p>
      </section>

      {/* Experience */}
      <section className={compact ? 'mt-4' : 'mt-7'}>
        <h2
          className={`border-b border-stone-200 pb-1 font-bold uppercase tracking-[0.14em] text-stone-500 ${
            compact ? 'text-[10px]' : 'text-xs'
          }`}
        >
          Experience
        </h2>
        <div className={compact ? 'mt-2.5 space-y-3' : 'mt-4 space-y-5'}>
          {resumeData.experience.map((job) => (
            <div key={`${job.company}-${job.period}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <h3
                  className={`font-semibold text-stone-950 ${
                    compact ? 'text-[12.5px]' : 'text-base'
                  }`}
                >
                  {job.role}{' '}
                  <span className="font-normal text-stone-500">·</span>{' '}
                  <span className="text-amber-900">{job.company}</span>
                </h3>
                <span
                  className={`font-mono text-stone-500 ${
                    compact ? 'text-[10.5px]' : 'text-xs'
                  }`}
                >
                  {job.period} · {job.location}
                </span>
              </div>
              <ul
                className={`mt-1.5 list-disc space-y-1 pl-4 text-stone-700 ${
                  compact ? 'space-y-0.5' : 'space-y-1.5'
                }`}
              >
                {job.highlights.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Selected Projects */}
      <section className={compact ? 'mt-4' : 'mt-7'}>
        <h2
          className={`border-b border-stone-200 pb-1 font-bold uppercase tracking-[0.14em] text-stone-500 ${
            compact ? 'text-[10px]' : 'text-xs'
          }`}
        >
          Selected Projects
        </h2>
        <div className={compact ? 'mt-2.5 space-y-2' : 'mt-4 space-y-4'}>
          {resumeData.projects.map((project) => (
            <div key={project.name}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  className={`font-semibold text-stone-950 ${
                    compact ? 'text-[12px]' : 'text-base'
                  }`}
                >
                  {project.name}
                </h3>
                <span
                  className={`font-mono text-stone-500 ${
                    compact ? 'text-[10px]' : 'text-xs'
                  }`}
                >
                  {project.stack} · {project.period}
                </span>
              </div>
              <p className="mt-0.5 text-stone-700">{project.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Skills & Education */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          compact ? 'mt-4 sm:grid-cols-12' : 'mt-7 sm:grid-cols-12 sm:gap-6'
        }`}
      >
        <section className="sm:col-span-7">
          <h2
            className={`border-b border-stone-200 pb-1 font-bold uppercase tracking-[0.14em] text-stone-500 ${
              compact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            Skills
          </h2>
          <div className={compact ? 'mt-2 space-y-1.5' : 'mt-3 space-y-2.5'}>
            {resumeData.skills.map((group) => (
              <div key={group.category} className="flex flex-wrap items-baseline gap-1.5">
                <span className="font-semibold text-stone-900">
                  {group.category}:
                </span>
                <span className="text-stone-700">{group.items.join(', ')}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="sm:col-span-5">
          <h2
            className={`border-b border-stone-200 pb-1 font-bold uppercase tracking-[0.14em] text-stone-500 ${
              compact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            Education
          </h2>
          <div className={compact ? 'mt-2 space-y-1.5' : 'mt-3 space-y-2.5'}>
            {resumeData.education.map((edu) => (
              <div key={edu.school}>
                <div className="font-semibold text-stone-950">{edu.school}</div>
                <div className="text-stone-700">{edu.degree}</div>
                <div className="font-mono text-[10.5px] text-stone-500">
                  {edu.period}
                </div>
                <div className="mt-0.5 text-stone-600">{edu.details}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </article>
  )
}

export default function ResumeModal({
  onBackToDesk,
  backLabel = 'Back to desk',
}) {
  const [viewMode, setViewMode] = useState('whole')
  const previewContainerRef = useRef(null)
  const [pageScale, setPageScale] = useState(0.7)

  useEffect(() => {
    if (viewMode !== 'whole') return undefined
    const container = previewContainerRef.current
    if (!container) return undefined

    const updateScale = () => {
      const rect = container.getBoundingClientRect()
      const availW = Math.max(240, rect.width - 32)
      const availH = Math.max(240, rect.height - 32)
      const nextScale = Math.min(1, availW / PAGE_WIDTH, availH / PAGE_HEIGHT)
      setPageScale(nextScale)
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(container)
    return () => observer.disconnect()
  }, [viewMode])

  const handlePrint = () => {
    window.print()
  }

  return (
    <>
      {/* Interactive Modal Overlay (hidden when printing) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onBackToDesk}
        className="no-print fixed inset-0 z-40 flex items-center justify-center bg-stone-950/70 p-3 backdrop-blur-md sm:p-6"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Printable Resume Viewer"
          initial={{ opacity: 0, scale: 0.88, x: -36, y: 24 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, x: -24, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(event) => event.stopPropagation()}
          className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-stone-900/95 shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
        >
          {/* Modal Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-stone-950/80 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackToDesk}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:border-amber-300/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
                <span>{backLabel}</span>
              </button>

              <div className="hidden items-center gap-2 text-xs text-stone-400 md:flex">
                <FileText className="h-3.5 w-3.5 text-emerald-300" />
                <span className="font-medium text-stone-200">
                  {resumeData.name} — Resume
                </span>
              </div>
            </div>

            {/* Required Controls: Whole page, Reading view, Print */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Resume view mode"
                className="flex items-center rounded-full border border-white/10 bg-stone-900 p-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('whole')}
                  aria-pressed={viewMode === 'whole'}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    viewMode === 'whole'
                      ? 'bg-amber-300 text-stone-950 shadow'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Whole page</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('reading')}
                  aria-pressed={viewMode === 'reading'}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    viewMode === 'reading'
                      ? 'bg-amber-300 text-stone-950 shadow'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Reading view</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={onBackToDesk}
                aria-label="Close resume modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Resume Body Area */}
          {viewMode === 'whole' ? (
            <div
              ref={previewContainerRef}
              className="relative flex flex-1 items-center justify-center overflow-hidden bg-stone-800/80 p-4"
            >
              <div
                style={{
                  width: PAGE_WIDTH * pageScale,
                  height: PAGE_HEIGHT * pageScale,
                }}
                className="relative shrink-0"
              >
                <div
                  style={{
                    width: PAGE_WIDTH,
                    height: PAGE_HEIGHT,
                    transform: `scale(${pageScale})`,
                    transformOrigin: 'top left',
                  }}
                  className="overflow-hidden rounded-sm bg-white shadow-[0_24px_60px_rgba(0,0,0,0.55)] ring-1 ring-black/10"
                >
                  <ResumeSheetContent compact />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto bg-stone-900/60 px-4 py-6 sm:px-8">
              <div className="mx-auto max-w-3xl rounded-2xl bg-stone-50 shadow-2xl ring-1 ring-black/10">
                <ResumeSheetContent />
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Dedicated Print-Only Sheet (renders clean single-page layout on window.print()) */}
      <div className="print-only-resume hidden bg-white text-stone-950">
        <ResumeSheetContent compact />
      </div>
    </>
  )
}
