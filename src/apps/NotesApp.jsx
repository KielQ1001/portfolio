import { useEffect, useState } from 'react'
import { Lock, Plus, Trash2 } from 'lucide-react'

const STORAGE_KEY = 'portfolio-os:notes'

const WELCOME_NOTE = {
  id: 'welcome-portfolio-note',
  title: 'Welcome to Portfolio OS',
  readOnly: true,
  updatedAt: 'Pinned Note',
  content: `Thanks for stopping by my desk.

A quick guide to what's inside this workspace:
• Finder — Read through About, Career, Work projects, and Side projects.
• Browser — Browse curated GitHub, LinkedIn, Email, and featured project previews.
• Settings — Switch minimalist desktop wallpapers or toggle Dock magnification.
• Notes — Click the "+" button on the left to jot down your own scratchpad notes.

Anything you write here stays right in your browser using localStorage — no accounts, no servers, and your notes will still be waiting if you reload the page.`,
}

function loadVisitorNotes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) => item && typeof item.id === 'string' && typeof item.content === 'string',
    )
  } catch {
    return []
  }
}

function formatTimestamp(isoString) {
  try {
    const date = new Date(isoString)
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return 'Just now'
  }
}

export default function NotesApp() {
  const [visitorNotes, setVisitorNotes] = useState(() => loadVisitorNotes())
  const [selectedId, setSelectedId] = useState(() => {
    const initial = loadVisitorNotes()
    return initial.length > 0 ? initial[0].id : WELCOME_NOTE.id
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(visitorNotes))
    } catch {
      // Ignore storage write failures in restricted browsing modes
    }
  }, [visitorNotes])

  const allNotes = [WELCOME_NOTE, ...visitorNotes]
  const activeNote =
    allNotes.find((note) => note.id === selectedId) || WELCOME_NOTE

  const handleCreateNote = () => {
    const newNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      content: '',
      updatedAt: new Date().toISOString(),
    }
    setVisitorNotes((prev) => [newNote, ...prev])
    setSelectedId(newNote.id)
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

  const handleDeleteNote = (id) => {
    const nextList = visitorNotes.filter((note) => note.id !== id)
    setVisitorNotes(nextList)
    if (selectedId === id) {
      setSelectedId(nextList.length > 0 ? nextList[0].id : WELCOME_NOTE.id)
    }
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white text-stone-800">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Notes Column */}
        <aside className="flex w-48 shrink-0 flex-col border-r border-stone-900/[0.07] bg-[#f7f4ef] select-none sm:w-56">
          <div className="flex items-center justify-between border-b border-stone-900/[0.06] px-3 py-2.5">
            <span className="text-xs font-semibold tracking-tight text-stone-700">
              All Notes ({allNotes.length})
            </span>
            <button
              type="button"
              onClick={handleCreateNote}
              aria-label="New note"
              title="New note"
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-stone-300/80 bg-white px-2 text-[11px] font-medium text-stone-700 shadow-[0_1px_1px_rgba(0,0,0,0.03)] transition hover:border-stone-400/70 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/30"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto p-2">
            {allNotes.map((note) => {
              const isSelected = note.id === activeNote.id
              const displayTitle = note.title?.trim() || 'Untitled Note'
              const snippet =
                note.content?.trim().split('\n')[0] || 'No additional text'

              return (
                <div
                  key={note.id}
                  className={`group relative flex items-start rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-[#efe6d8] text-stone-950'
                      : 'text-stone-700 hover:bg-stone-900/[0.04]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className="min-w-0 flex-1 cursor-pointer px-2.5 py-2 text-left focus-visible:outline-none"
                  >
                    <div className="flex items-center gap-1.5">
                      {note.readOnly && (
                        <Lock className="h-3 w-3 shrink-0 text-[#9a5b3f]" />
                      )}
                      <span className="truncate text-[12.5px] font-semibold">
                        {displayTitle}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-stone-500">
                      {snippet}
                    </p>
                    <span className="mt-1 block text-[10px] text-stone-400">
                      {note.readOnly
                        ? note.updatedAt
                        : formatTimestamp(note.updatedAt)}
                    </span>
                  </button>

                  {!note.readOnly && (
                    <button
                      type="button"
                      aria-label={`Delete ${displayTitle}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        handleDeleteNote(note.id)
                      }}
                      className="mt-2 mr-1.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-stone-400 opacity-0 transition group-hover:opacity-100 hover:bg-stone-900/[0.08] hover:text-rose-600 focus-visible:opacity-100 focus-visible:outline-none"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </aside>

        {/* Right Editor / Reader Pane */}
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
          <div className="flex shrink-0 items-center justify-between border-b border-stone-900/[0.06] px-5 py-2.5 text-[11px] text-stone-400 select-none">
            <span>
              {activeNote.readOnly
                ? 'Pinned portfolio note · Read-only'
                : `Edited ${formatTimestamp(activeNote.updatedAt)}`}
            </span>

            {!activeNote.readOnly && (
              <button
                type="button"
                onClick={() => handleDeleteNote(activeNote.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-stone-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
            )}
          </div>

          {activeNote.readOnly ? (
            <div className="flex-1 overflow-y-auto px-6 py-5 select-text">
              <h1 className="text-lg font-semibold tracking-tight text-stone-950">
                {activeNote.title}
              </h1>
              <div className="mt-4 whitespace-pre-line text-[13.5px] leading-relaxed text-stone-700">
                {activeNote.content}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col overflow-hidden px-6 py-4">
              <input
                type="text"
                value={activeNote.title}
                onChange={(event) =>
                  handleUpdateNote(activeNote.id, { title: event.target.value })
                }
                placeholder="Note title"
                aria-label="Note title"
                className="w-full border-none bg-transparent text-lg font-semibold tracking-tight text-stone-950 placeholder:text-stone-300 focus:outline-none"
              />
              <textarea
                value={activeNote.content}
                onChange={(event) =>
                  handleUpdateNote(activeNote.id, { content: event.target.value })
                }
                placeholder="Write a quick note, question, or idea..."
                aria-label="Note body"
                className="mt-3 flex-1 resize-none border-none bg-transparent text-[13.5px] leading-relaxed text-stone-700 placeholder:text-stone-300 focus:outline-none"
              />
            </div>
          )}
        </section>
      </div>

      {/* Subtle muted footer */}
      <footer className="flex shrink-0 items-center justify-between border-t border-stone-900/[0.06] bg-[#faf8f5] px-4 py-1.5 text-[11px] text-stone-400 select-none">
        <span>Saved locally in this browser</span>
        <span className="tabular-nums">
          {visitorNotes.length}{' '}
          {visitorNotes.length === 1 ? 'scratchpad note' : 'scratchpad notes'}
        </span>
      </footer>
    </div>
  )
}
