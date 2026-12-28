import { Globe, Mail, MapPin } from 'lucide-react'
import { resumeData } from '../data/resumeData'

/**
 * Shared single-source-of-truth Resume document rendered from /src/data/resumeData.js.
 * Used inside Windows 11 PdfViewerApp (fit-width & reading views) and the root @media print layout.
 */
export default function ResumeDocument({ compact = false }) {
  return (
    <article
      className={`text-left text-stone-900 select-text ${
        compact
          ? 'px-10 py-9 text-[11.5px] leading-[1.46]'
          : 'p-7 text-[14px] leading-relaxed sm:p-10'
      }`}
    >
      {/* Header */}
      <header className="border-b-2 border-stone-900 pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1
              className={`font-bold tracking-tight text-stone-950 ${
                compact ? 'text-[26px] leading-tight' : 'text-3xl'
              }`}
            >
              {resumeData.name}
            </h1>
            <p
              className={`mt-0.5 font-medium text-[#8e5338] ${
                compact ? 'text-[13px]' : 'text-[15px]'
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
          className={`font-bold tracking-[0.14em] text-stone-500 uppercase ${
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
          className={`border-b border-stone-200 pb-1 font-bold tracking-[0.14em] text-stone-500 uppercase ${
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
                    compact ? 'text-[12.5px]' : 'text-[15.5px]'
                  }`}
                >
                  {job.role}{' '}
                  <span className="font-normal text-stone-400">·</span>{' '}
                  <span className="text-[#8e5338]">{job.company}</span>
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
                className={`mt-1.5 list-disc pl-4 text-stone-700 ${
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
          className={`border-b border-stone-200 pb-1 font-bold tracking-[0.14em] text-stone-500 uppercase ${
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
                    compact ? 'text-[12px]' : 'text-[15px]'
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
            className={`border-b border-stone-200 pb-1 font-bold tracking-[0.14em] text-stone-500 uppercase ${
              compact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            Skills
          </h2>
          <div className={compact ? 'mt-2 space-y-1.5' : 'mt-3 space-y-2.5'}>
            {resumeData.skills.map((group) => (
              <div
                key={group.category}
                className="flex flex-wrap items-baseline gap-1.5"
              >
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
            className={`border-b border-stone-200 pb-1 font-bold tracking-[0.14em] text-stone-500 uppercase ${
              compact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            Certifications
          </h2>
          <div className={compact ? 'mt-2 space-y-2.5' : 'mt-3 space-y-3.5'}>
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
