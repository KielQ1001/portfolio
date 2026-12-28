import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plus, Trash2, WrapText, X } from 'lucide-react'
import { OS_ICONS } from '../os/osIcons'

const STORAGE_KEY = 'portfolio-os:notes'

const WELCOME_TAB = {
  id: 'welcome-portfolio-note',
  kind: 'readonly-text',
  title: 'Welcome.txt',
  content: `Welcome to Kiel Quinn's Windows 11 Portfolio Workspace.

Quick guide to what's inside:
• File Explorer — Browse About, Career, Work Projects, and Side Projects. Click any .txt file to open it right here in Notepad.
• Google Chrome — Quick links to GitHub, WiseTickets, and LinkedIn.
• Windows PowerShell — Run shell commands or ask natural-language questions about Kiel's stack, experience, and relocation.
• Settings — Switch between stock Windows 11 wallpapers (persisted automatically).
• Notepad — Click "+" in the tab bar above to jot down your own scratchpad notes.

Any scratchpad notes you create are saved locally in this browser via localStorage.`,
}

function loadVisitorNotes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.content === 'string',
      )
      .map((item) => ({
        ...item,
        kind: 'scratchpad',
      }))
  } catch {
    return []
  }
}

export default function NotepadApp({
  incomingFile = null,
  launchNonce = 0,
  titleBar,
}) {
  const noteSeqRef = useRef(1)
  const [visitorNotes, setVisitorNotes] = useState(() => loadVisitorNotes())
  const [openedFiles, setOpenedFiles] = useState(() =>
    incomingFile?.file
      ? [
          {
            id: `file-${incomingFile.file.id}`,
            kind: 'portfolio-doc',
            title: incomingFile.file.title.endsWith('.txt')
              ? incomingFile.file.title
              : `${incomingFile.file.title}.txt`,
            folderName: incomingFile.folderName || 'Portfolio',
            file: incomingFile.file,
          },
        ]
      : [],
  )
  const [selectedId, setSelectedId] = useState(() =>
    incomingFile?.file ? `file-${incomingFile.file.id}` : WELCOME_TAB.id,
  )
  const [wordWrap, setWordWrap] = useState(true)
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 })
  const [handledNonce, setHandledNonce] = useState(launchNonce)

  // Synchronize incoming File Explorer .txt launches or New Note requests without calling setState in an effect
  if (launchNonce !== handledNonce) {
    setHandledNonce(launchNonce)

    if (incomingFile?.createNew) {
      const id = `note-new-${launchNonce}`
      const next = {
        id,
        kind: 'scratchpad',
        title: `Untitled-${visitorNotes.length + 1}.txt`,
        content: '',
        updatedAt: new Date().toISOString(),
      }
      setVisitorNotes((prev) => [...prev, next])
      setSelectedId(id)
    } else if (incomingFile?.file) {
      const tabId = `file-${incomingFile.file.id}`
      const tabTitle = incomingFile.file.title.endsWith('.txt')
        ? incomingFile.file.title
        : `${incomingFile.file.title}.txt`
      setOpenedFiles((prev) => {
        if (prev.some((f) => f.id === tabId)) return prev
        return [
          ...prev,
          {
            id: tabId,
            kind: 'portfolio-doc',
            title: tabTitle,
            folderName: incomingFile.folderName || 'Portfolio',
            file: incomingFile.file,
          },
        ]
      })
      setSelectedId(tabId)
    }
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(visitorNotes))
    } catch {
      // Ignore storage write failures in restricted browsing modes
    }
  }, [visitorNotes])

  const allTabs = [WELCOME_TAB, ...openedFiles, ...visitorNotes]
  const activeTab = allTabs.find((t) => t.id === selectedId) || WELCOME_TAB

  const handleCreateNote = () => {
    const id = `note-${Date.now()}-${noteSeqRef.current}`
    noteSeqRef.current += 1
    const newNote = {
      id,
      kind: 'scratchpad',
      title: `Untitled-${visitorNotes.length + 1}.txt`,
      content: '',
      updatedAt: new Date().toISOString(),
    }
    setVisitorNotes((prev) => [...prev, newNote])
    setSelectedId(id)
    setCursorPos({ line: 1, col: 1 })
  }

  const handleCloseTab = (tab) => {
    if (tab.kind === 'readonly-text') return
    if (tab.kind === 'portfolio-doc') {
      const next = openedFiles.filter((f) => f.id !== tab.id)
      setOpenedFiles(next)
      if (selectedId === tab.id) {
        setSelectedId(
          next[next.length - 1]?.id ||
            visitorNotes[0]?.id ||
            WELCOME_TAB.id,
        )
      }
      return
    }
    const next = visitorNotes.filter((n) => n.id !== tab.id)
    setVisitorNotes(next)
    if (selectedId === tab.id) {
      setSelectedId(
        next[next.length - 1]?.id ||
          openedFiles[openedFiles.length - 1]?.id ||
          WELCOME_TAB.id,
      )
    }
  }

  const handleUpdateNote = (id, patch) => {
    setVisitorNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? { ...note, ...patch, updatedAt: new Date().toISOString() }
          : note,
      ),
    )
  }

  const handleCursorUpdate = (event) => {
    const el = event.currentTarget
    const before = el.value.slice(0, el.selectionStart || 0)
    const lines = before.split('\n')
    setCursorPos({
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    })
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white text-zinc-900">
      {/* Integrated Windows 11 Notepad Title + Tab Bar (tabs, + button, and Minimize/Maximize/Close in one bar) */}
      <div
        {...(titleBar?.dragProps || {})}
        className={`flex h-10 shrink-0 items-end justify-between bg-[#ececec] pl-2 select-none ${
          titleBar?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto pt-1.5 pr-3">
          {allTabs.map((tab) => {
            const isSelected = tab.id === activeTab.id
            const displayTitle = tab.title?.trim() || 'Untitled.txt'
            return (
              <div
                key={tab.id}
                data-no-drag
                className={`group flex max-w-[190px] min-w-[105px] items-center justify-between gap-1.5 rounded-t-[7px] px-2.5 py-1.5 text-[11.5px] transition-colors ${
                  isSelected
                    ? 'bg-[#fafafa] font-medium text-zinc-900 shadow-[0_-1px_3px_rgba(0,0,0,0.04)]'
                    : 'bg-transparent text-zinc-600 hover:bg-white/55 hover:text-zinc-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(tab.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left focus-visible:outline-none"
                >
                  <img
                    src={OS_ICONS.notepad}
                    alt=""
                    draggable={false}
                    className="h-3.5 w-3.5 shrink-0 object-contain"
                  />
                  <span className="truncate">{displayTitle}</span>
                </button>

                {tab.kind !== 'readonly-text' && (
                  <button
                    type="button"
                    aria-label={`Close ${displayTitle}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      handleCloseTab(tab)
                    }}
                    className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-800"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            )
          })}

          <button
            type="button"
            onClick={handleCreateNote}
            aria-label="New Notepad tab"
            title="New scratchpad note"
            className="mb-1 inline-flex h-6.5 w-6.5 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-600 transition hover:bg-black/[0.07] hover:text-zinc-950"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right-aligned Windows 11 Minimize / Maximize / Close controls in the same bar */}
        {titleBar?.captionButtons}
      </div>

      {/* Subtle Windows 11 Notepad Menu Bar (File / Edit / View) */}
      <div className="flex shrink-0 items-center justify-between border-b border-zinc-200/80 bg-[#fafafa] px-3 py-1 text-[11.5px] text-zinc-700 select-none">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCreateNote}
            className="cursor-pointer rounded px-2 py-0.5 transition hover:bg-zinc-200/70"
          >
            File · New
          </button>
          <button
            type="button"
            onClick={() => setWordWrap((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 transition hover:bg-zinc-200/70 ${
              wordWrap ? 'text-[#0067c0]' : 'text-zinc-600'
            }`}
          >
            <WrapText className="h-3 w-3" />
            <span>View · Word wrap</span>
          </button>
        </div>

        {activeTab.kind === 'scratchpad' && (
          <button
            type="button"
            onClick={() => handleCloseTab(activeTab)}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px] text-zinc-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3 w-3" />
            <span>Delete note</span>
          </button>
        )}
      </div>

      {/* Main Document / Editor Canvas */}
      {activeTab.kind === 'portfolio-doc' ? (
        /* Formatted Portfolio File View (opened from File Explorer) inside Notepad */
        <article className="flex-1 overflow-y-auto bg-white px-6 py-5 select-text sm:px-8">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
              <div>
                <p className="text-[11.5px] font-medium text-[#0067c0]">
                  {activeTab.file.role}
                </p>
                <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-950">
                  {activeTab.file.title}
                </h1>
              </div>
              <span className="font-mono text-[11px] text-zinc-400">
                {activeTab.folderName} · {activeTab.file.date}
              </span>
            </div>

            {activeTab.file.tags?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeTab.file.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-4 rounded-lg border border-zinc-200/90 bg-[#f8fafc] p-3.5 text-[13px] leading-relaxed text-zinc-700">
              {activeTab.file.summary}
            </p>

            {activeTab.file.body?.length > 0 && (
              <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-zinc-700">
                {activeTab.file.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            )}

            {activeTab.file.highlights?.length > 0 && (
              <div className="mt-5">
                <h2 className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Key Highlights
                </h2>
                <ul className="mt-2 space-y-1.5">
                  {activeTab.file.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-zinc-700"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0067c0]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab.file.links?.length > 0 && (
              <div className="mt-5 border-t border-zinc-200/80 pt-4">
                <h2 className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Links
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeTab.file.links.map((link) => (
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
                      className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-[#0067c0]/40 hover:bg-[#f5f9ff] hover:text-[#0067c0]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      ) : activeTab.kind === 'readonly-text' ? (
        <div
          className={`flex-1 overflow-auto bg-white px-5 py-4 font-mono text-[13px] leading-relaxed text-zinc-800 select-text ${
            wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre'
          }`}
        >
          {activeTab.content}
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden bg-white px-5 py-3.5">
          <input
            type="text"
            value={activeTab.title}
            onChange={(event) =>
              handleUpdateNote(activeTab.id, { title: event.target.value })
            }
            placeholder="Untitled.txt"
            aria-label="Note filename"
            className="w-full border-b border-zinc-100 pb-2 text-sm font-semibold text-zinc-900 placeholder:text-zinc-300 focus:outline-none"
          />
          <textarea
            value={activeTab.content}
            onChange={(event) => {
              handleUpdateNote(activeTab.id, { content: event.target.value })
              handleCursorUpdate(event)
            }}
            onKeyUp={handleCursorUpdate}
            onClick={handleCursorUpdate}
            placeholder="Start typing in Notepad..."
            aria-label="Notepad editor"
            className={`mt-2.5 flex-1 resize-none border-none bg-transparent font-mono text-[13px] leading-relaxed text-zinc-800 placeholder:text-zinc-300 focus:outline-none ${
              wordWrap ? 'whitespace-pre-wrap' : 'whitespace-pre overflow-x-auto'
            }`}
          />
        </div>
      )}

      {/* Authentic Windows 11 Notepad Status Bar */}
      <footer className="flex h-6 shrink-0 items-center justify-between border-t border-zinc-200 bg-[#f3f3f3] px-3.5 text-[11px] text-zinc-500 select-none">
        <span className="tabular-nums">
          Ln {cursorPos.line}, Col {cursorPos.col}
        </span>
        <div className="flex items-center gap-3.5">
          <span>100%</span>
          <span className="hidden sm:inline">Windows (CRLF)</span>
          <span>UTF-8 · Saved locally</span>
        </div>
      </footer>
    </div>
  )
}
