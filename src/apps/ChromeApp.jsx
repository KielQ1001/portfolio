import { useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Lock,
  Plus,
  RotateCw,
  X,
} from 'lucide-react'
import { getBookmarkById } from '../data/bookmarks'
import { OS_ICONS } from '../os/osIcons'

function normalizeExternalUrl(url) {
  if (!url) return '#'
  if (/^(?:https?:|mailto:)/i.test(url)) return url
  return `https://${url}`
}

// Curated Chrome Quick Links (GitHub, WiseTickets, LinkedIn) sourced from /src/data/bookmarks.js
const CHROME_SHORTCUTS = [
  {
    id: 'github',
    shortLabel: 'GitHub',
    icon: OS_ICONS.githubBlack,
    bookmarkId: 'github',
  },
  {
    id: 'WiseTickets',
    shortLabel: 'WiseTickets',
    icon: OS_ICONS.wisetickets,
    bookmarkId: 'WiseTickets',
  },
  {
    id: 'linkedin',
    shortLabel: 'LinkedIn',
    icon: OS_ICONS.linkedin,
    bookmarkId: 'linkedin',
  },
]

export default function ChromeApp({ titleBar }) {
  const tabSeqRef = useRef(2)
  const [tabs, setTabs] = useState(() => [{ id: 'tab-1', bookmarkId: null }])
  const [activeTabId, setActiveTabId] = useState('tab-1')

  const activeTab = tabs.find((tab) => tab.id === activeTabId) || tabs[0]
  const activeBookmark = activeTab?.bookmarkId
    ? getBookmarkById(activeTab.bookmarkId)
    : null
  const activeShortcut = CHROME_SHORTCUTS.find(
    (s) => s.bookmarkId === activeTab?.bookmarkId,
  )

  const handleOpenNewTab = (bookmarkId = null) => {
    const id = `tab-${tabSeqRef.current}`
    tabSeqRef.current += 1
    setTabs((prev) => [...prev, { id, bookmarkId }])
    setActiveTabId(id)
  }

  const handleCloseTab = (tabId) => {
    if (tabs.length === 1) {
      setTabs([{ id: tabId, bookmarkId: null }])
      return
    }
    const index = tabs.findIndex((t) => t.id === tabId)
    const remaining = tabs.filter((t) => t.id !== tabId)
    setTabs(remaining)
    if (activeTabId === tabId) {
      const fallback = remaining[Math.max(0, index - 1)] || remaining[0]
      setActiveTabId(fallback.id)
    }
  }

  const handleNavigate = (bookmarkId) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id ? { ...tab, bookmarkId } : tab,
      ),
    )
  }

  const addressValue = activeBookmark
    ? normalizeExternalUrl(activeBookmark.url)
    : ''

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white text-zinc-800">
      {/* Integrated Chrome Title + Tab Strip (tabs, + button, and Minimize/Maximize/Close in one bar) */}
      <div
        {...(titleBar?.dragProps || {})}
        className={`flex h-10 shrink-0 items-end justify-between bg-[#dee1e6] pl-2 select-none ${
          titleBar?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto pt-1.5 pr-3">
          {tabs.map((tab) => {
            const shortcut = CHROME_SHORTCUTS.find(
              (s) => s.bookmarkId === tab.bookmarkId,
            )
            const bm = tab.bookmarkId ? getBookmarkById(tab.bookmarkId) : null
            const isActive = tab.id === activeTab.id
            const label = shortcut?.shortLabel || bm?.title || 'New Tab'

            return (
              <div
                key={tab.id}
                data-no-drag
                className={`group flex max-w-[195px] min-w-[115px] items-center justify-between gap-2 rounded-t-lg px-3 py-1.5 text-[11.5px] transition-colors ${
                  isActive
                    ? 'bg-white font-medium text-zinc-900 shadow-[0_-1px_4px_rgba(0,0,0,0.05)]'
                    : 'bg-transparent text-zinc-600 hover:bg-white/55 hover:text-zinc-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left focus-visible:outline-none"
                >
                  <img
                    src={shortcut?.icon || OS_ICONS.chrome}
                    alt=""
                    draggable={false}
                    className="h-3.5 w-3.5 shrink-0 object-contain"
                  />
                  <span className="truncate">{label}</span>
                </button>

                <button
                  type="button"
                  aria-label={`Close ${label} tab`}
                  onClick={(event) => {
                    event.stopPropagation()
                    handleCloseTab(tab.id)
                  }}
                  className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-700"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            )
          })}

          <button
            type="button"
            onClick={() => handleOpenNewTab(null)}
            aria-label="New tab"
            title="New tab"
            className="mb-1 inline-flex h-6.5 w-6.5 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-black/[0.08] hover:text-zinc-900"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right-aligned Windows 11 Minimize / Maximize / Close controls in the same bar */}
        {titleBar?.captionButtons}
      </div>

      {/* Chrome Navigation & Rounded Omnibox Bar */}
      <div className="flex shrink-0 items-center gap-1.5 bg-white px-2.5 py-2 select-none">
        <button
          type="button"
          disabled={!activeBookmark}
          onClick={() => handleNavigate(null)}
          aria-label="Back"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-default disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled
          aria-label="Forward"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 opacity-35"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleNavigate(activeTab.bookmarkId)}
          aria-label="Reload"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>

        {/* Omnibox */}
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[#a8c7fa] bg-[#f1f3f4] px-3.5 py-1 ring-2 ring-[#d3e3fd]/60">
          {activeBookmark && (
            <Lock className="h-3 w-3 shrink-0 text-zinc-500" />
          )}
          <input
            type="text"
            readOnly
            aria-label="Chrome address bar"
            value={addressValue}
            placeholder="Search the web"
            className="w-full cursor-default truncate bg-transparent text-[12px] text-zinc-700 placeholder:text-zinc-500 focus:outline-none"
          />
        </div>

        {activeBookmark && (
          <a
            href={normalizeExternalUrl(activeBookmark.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11.5px] font-medium text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
          >
            <span className="hidden sm:inline">Open site</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
          </a>
        )}
      </div>

      {/* Bookmarks Quick-Links Strip (GitHub, WiseTickets, LinkedIn) */}
      <div className="flex shrink-0 items-center gap-1 border-b border-zinc-200 bg-white px-3 pb-1.5 select-none">
        {CHROME_SHORTCUTS.map((shortcut) => {
          const isCurrent = activeTab.bookmarkId === shortcut.bookmarkId
          return (
            <button
              key={shortcut.id}
              type="button"
              onClick={() => handleNavigate(shortcut.bookmarkId)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] transition-colors ${
                isCurrent
                  ? 'bg-zinc-200/80 font-medium text-zinc-950'
                  : 'text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              <img
                src={shortcut.icon}
                alt=""
                draggable={false}
                className="h-3.5 w-3.5 object-contain"
              />
              <span>{shortcut.shortLabel}</span>
            </button>
          )
        })}
      </div>

      {/* Main Chrome Viewport */}
      <div className="flex-1 overflow-y-auto bg-white px-6 py-8 select-text">
        {!activeBookmark ? (
          /* Clean Minimal New Tab Page matching Example_Google_Browser_Render.png */
          <div className="mx-auto flex h-full max-w-lg flex-col items-center justify-center text-center">
            <img
              src={OS_ICONS.chrome}
              alt="Google Chrome"
              draggable={false}
              className="h-11 w-11 object-contain"
            />
            <h1 className="mt-3.5 font-serif text-2xl font-bold tracking-tight text-zinc-900">
              My bookmarks
            </h1>
            <p className="mt-1 text-xs text-zinc-500">Sites I come back to.</p>

            {/* Centered Quick-Link Shortcut Tiles: GitHub, WiseTickets, LinkedIn */}
            <div className="mt-8 flex flex-wrap items-start justify-center gap-7">
              {CHROME_SHORTCUTS.map((shortcut) => {
                const bm = getBookmarkById(shortcut.bookmarkId)
                return (
                  <button
                    key={shortcut.id}
                    type="button"
                    onClick={() => handleNavigate(shortcut.bookmarkId)}
                    className="group flex w-24 cursor-pointer flex-col items-center gap-2.5 focus-visible:outline-none"
                  >
                    <div className="flex h-15 w-15 items-center justify-center rounded-2xl border border-zinc-200/90 bg-white shadow-[0_3px_12px_rgba(0,0,0,0.06)] transition duration-150 group-hover:-translate-y-0.5 group-hover:border-zinc-300 group-hover:shadow-[0_8px_20px_rgba(0,0,0,0.1)]">
                      <img
                        src={shortcut.icon}
                        alt={shortcut.shortLabel}
                        draggable={false}
                        className="h-9 w-9 rounded-md object-contain"
                      />
                    </div>
                    <div className="w-full">
                      <div className="text-[12.5px] font-medium text-zinc-800 group-hover:text-zinc-950">
                        {shortcut.shortLabel}
                      </div>
                      {bm && (
                        <div className="mt-0.5 truncate text-[10px] text-zinc-400">
                          {bm.category}
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          /* Rich Static Bookmark Preview Card (zero blocked iframes) */
          <div className="mx-auto max-w-xl">
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-[0_6px_24px_rgba(0,0,0,0.06)]">
              <div className={`px-6 py-5 text-white ${activeBookmark.accentBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium">
                    {activeShortcut && (
                      <img
                        src={activeShortcut.icon}
                        alt=""
                        className="h-3.5 w-3.5 rounded-sm bg-white/90 object-contain p-0.5"
                      />
                    )}
                    <span>{activeBookmark.category}</span>
                  </span>
                  <span className="font-mono text-[11px] text-white/80">
                    {activeBookmark.domain}
                  </span>
                </div>

                <h1 className="mt-3 text-xl font-semibold tracking-tight">
                  {activeBookmark.title}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-white/85">
                  {activeBookmark.subtitle}
                </p>

                <div className="mt-4">
                  <a
                    href={normalizeExternalUrl(activeBookmark.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 shadow-xs transition hover:bg-zinc-100"
                  >
                    <span>Open in new tab</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {activeBookmark.stats?.length > 0 && (
                <div className="grid grid-cols-3 divide-x divide-zinc-100 border-b border-zinc-100 bg-zinc-50/70">
                  {activeBookmark.stats.map((stat) => (
                    <div key={stat.label} className="px-3 py-2.5 text-center">
                      <div className="text-xs font-semibold text-zinc-900">
                        {stat.value}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-zinc-500">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-5">
                <div className="text-[10.5px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Highlights
                </div>
                <div className="mt-2.5 space-y-2">
                  {activeBookmark.featuredItems.map((entry) => (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50/60 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold text-zinc-900">
                          {entry.name}
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-zinc-500">
                          {entry.detail}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] text-zinc-500">
                        {entry.meta}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleNavigate(null)}
                    className="cursor-pointer font-medium text-zinc-500 hover:text-zinc-900"
                  >
                    ← Back to My bookmarks
                  </button>
                  <a
                    href={normalizeExternalUrl(activeBookmark.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0b57d0] hover:underline"
                  >
                    <span>Open in new tab ↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
