import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  ChevronRight,
  FileText,
  FolderKanban,
  Sparkles,
  User,
} from 'lucide-react'
import { filesystemFolders, getFolderById } from '../data/filesystem'
import { useWindowManager } from '../os/WindowContext'

const FOLDER_ICONS = {
  User,
  Briefcase,
  FolderKanban,
  Sparkles,
}

export default function FinderApp({ initialFolder = 'about', bounds }) {
  const { openApp } = useWindowManager()
  const [activeFolderId, setActiveFolderId] = useState(
    () => getFolderById(initialFolder).id,
  )
  const [selectedFileId, setSelectedFileId] = useState(null)

  const currentFolder = getFolderById(activeFolderId)
  const selectedFile =
    currentFolder.files.find((file) => file.id === selectedFileId) || null

  const handleSelectFolder = (folderId) => {
    setActiveFolderId(folderId)
    setSelectedFileId(null)
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-white text-stone-800 select-text">
      {/* Left Translucent Sidebar */}
      <aside
        aria-label="Portfolio folders"
        className="flex w-44 shrink-0 flex-col border-r border-stone-900/[0.07] bg-[#f6f3ee]/85 p-2.5 backdrop-blur-md select-none sm:w-48"
      >
        <div className="px-2 pt-1 pb-2 text-[10.5px] font-semibold tracking-wider text-stone-400 uppercase">
          Portfolio
        </div>

        <nav className="flex flex-col gap-0.5">
          {filesystemFolders.map((folder) => {
            const Icon = FOLDER_ICONS[folder.icon] || FileText
            const isSelected = folder.id === currentFolder.id
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => handleSelectFolder(folder.id)}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 ${
                  isSelected
                    ? 'bg-stone-900/[0.08] font-medium text-stone-950'
                    : 'text-stone-600 hover:bg-stone-900/[0.04] hover:text-stone-900'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isSelected ? 'text-[#9a5b3f]' : 'text-stone-500'
                    }`}
                    strokeWidth={1.85}
                  />
                  <span className="truncate">{folder.name}</span>
                </span>
                <span className="text-[10.5px] font-medium text-stone-400 tabular-nums">
                  {folder.files.length}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-stone-900/[0.06] px-2 pt-2.5 text-[10.5px] leading-snug text-stone-400">
          {currentFolder.files.length}{' '}
          {currentFolder.files.length === 1 ? 'item' : 'items'}
        </div>
      </aside>

      {/* Right Content Pane */}
      <section className="flex flex-1 flex-col overflow-hidden bg-white">
        {selectedFile ? (
          /* Clean Document Reader View */
          <div className="flex h-full flex-col overflow-hidden">
            <div className="flex shrink-0 items-center justify-between border-b border-stone-900/[0.06] bg-[#fcfbf9] px-5 py-2.5 select-none">
              <button
                type="button"
                onClick={() => setSelectedFileId(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-900/[0.05] hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to {currentFolder.name}</span>
              </button>
              <span className="font-mono text-[11px] text-stone-400">
                {selectedFile.date}
              </span>
            </div>

            <article className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-[#9a5b3f]">
                  {selectedFile.role}
                </p>
                <h1 className="mt-1 text-xl font-semibold tracking-tight text-stone-950 sm:text-2xl">
                  {selectedFile.title}
                </h1>

                {selectedFile.tags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {selectedFile.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-stone-200/90 bg-[#f7f4ef] px-2.5 py-0.5 text-[11px] font-medium text-stone-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-5 rounded-xl border border-stone-200/80 bg-[#faf8f5] p-4 text-[13.5px] leading-relaxed text-stone-700">
                  {selectedFile.summary}
                </p>

                {selectedFile.body?.length > 0 && (
                  <div className="mt-5 space-y-3.5 text-[13.5px] leading-relaxed text-stone-700">
                    {selectedFile.body.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {selectedFile.highlights?.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                      Key Highlights
                    </h2>
                    <ul className="mt-2.5 space-y-2">
                      {selectedFile.highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-[13px] leading-relaxed text-stone-700"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c48668]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedFile.links?.length > 0 && (
                  <div className="mt-6 border-t border-stone-200/80 pt-5">
                    <h2 className="text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                      Links
                    </h2>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {selectedFile.links.map((link) => (
                        <a
                          key={link.label}
                          href={link.url}
                          target={
                            link.url.startsWith('mailto:') ? undefined : '_blank'
                          }
                          rel={
                            link.url.startsWith('mailto:')
                              ? undefined
                              : 'noopener noreferrer'
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-stone-300 hover:bg-[#faf7f2] hover:text-stone-950"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-stone-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          </div>
        ) : (
          /* Folder File List View */
          <div className="flex h-full flex-col overflow-hidden">
            <div className="shrink-0 border-b border-stone-900/[0.06] bg-[#fcfbf9] px-5 py-3 select-none">
              <h1 className="text-sm font-semibold tracking-tight text-stone-900">
                {currentFolder.name}
              </h1>
              <p className="mt-0.5 text-xs text-stone-500">
                {currentFolder.description}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5">
              <div className="space-y-1.5">
                {currentFolder.files.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => {
                      if (file.kind === 'preview') {
                        openApp('preview', bounds)
                        return
                      }
                      setSelectedFileId(file.id)
                    }}
                    className="group flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border border-transparent px-3.5 py-3 text-left transition-colors hover:border-stone-200/80 hover:bg-[#faf8f4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200/80 bg-white text-stone-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] group-hover:border-[#d6bba7] group-hover:text-[#9a5b3f]">
                        <FileText className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-[13px] font-semibold text-stone-900">
                            {file.title}
                          </span>
                          <span className="font-mono text-[10.5px] text-stone-400">
                            {file.date}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] font-medium text-stone-500">
                          {file.role}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">
                          {file.summary}
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:text-stone-500" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
