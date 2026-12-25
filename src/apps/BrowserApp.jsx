import { useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Home,
  Lock,
  Plus,
  X,
} from 'lucide-react'
import { bookmarks, getBookmarkById } from '../data/bookmarks'

function createTab(bookmarkId = null) {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    bookmarkId,
  }
}

export default function BrowserApp() {
  const [tabs, setTabs] = useState(() => [createTab(null)])
  const [activeTabId, setActiveTabId] = useState(() => tabs[0].id)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const activeTab = tabs.find((tab) => tab.id === activeTabId) || tabs[0]
  const activeBookmark = activeTab?.bookmarkId
    ? getBookmarkById(activeTab.bookmarkId)
    : null

  const handleOpenNewTab = (bookmarkId = null) => {
    const nextTab = createTab(bookmarkId)
    setTabs((prev) => [...prev, nextTab])
    setActiveTabId(nextTab.id)
    setCopiedEmail(false)
  }

  const handleCloseTab = (tabId) => {
    if (tabs.length === 1) {
      // Reset the single remaining tab back to Start Page
      const fresh = createTab(null)
      setTabs([fresh])
      setActiveTabId(fresh.id)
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

  const handleNavigateCurrentTab = (bookmarkId) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id ? { ...tab, bookmarkId } : tab,
      ),
    )
    setCopiedEmail(false)
  }

  const handleCopyEmail = async (email) => {
    try {
      await navigator.clipboard.writeText(email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 1800)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  const addressValue = activeBookmark
    ? activeBookmark.url.startsWith('mailto:')
      ? activeBookmark.url
      : `https://${activeBookmark.domain}`
    : 'portfolio://bookmarks'

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white text-stone-800">
      {/* Minimal Tab Bar */}
      <div className="flex shrink-0 items-center gap-1 border-b border-stone-900/[0.06] bg-[#f4f1ec] px-2 pt-1.5 select-none">
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const bm = tab.bookmarkId ? getBookmarkById(tab.bookmarkId) : null
            const isActive = tab.id === activeTab.id
            const label = bm ? bm.title : 'Bookmarks'

            return (
              <div
                key={tab.id}
                className={`group flex max-w-[190px] min-w-[110px] items-center justify-between gap-1.5 rounded-t-lg border-x border-t px-2.5 py-1.5 text-[11.5px] transition-colors ${
                  isActive
                    ? 'border-stone-900/[0.08] bg-white font-medium text-stone-900'
                    : 'border-transparent bg-transparent text-stone-500 hover:bg-white/60 hover:text-stone-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabId(tab.id)
                    setCopiedEmail(false)
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left focus-visible:outline-none"
                >
                  <span
                    style={{ backgroundColor: bm ? bm.dotColor : '#a8a29e' }}
                    className="h-2 w-2 shrink-0 rounded-full"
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
                  className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded text-stone-400 transition hover:bg-stone-900/[0.08] hover:text-stone-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )
          })}
        </div>

        <button
          type="button"
          onClick={() => handleOpenNewTab(null)}
          aria-label="New browser tab"
          title="New tab"
          className="mb-1 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-stone-500 transition hover:bg-stone-900/[0.07] hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Toolbar with Read-only Address Bar */}
      <div className="flex shrink-0 items-center gap-2 border-b border-stone-900/[0.07] bg-white px-3 py-2 select-none">
        <button
          type="button"
          onClick={() => handleNavigateCurrentTab(null)}
          aria-label="Bookmarks start page"
          title="Bookmarks"
          className={`inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 ${
            !activeBookmark
              ? 'bg-stone-100 text-stone-900'
              : 'text-stone-500 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Home className="h-3.5 w-3.5" />
        </button>

        {/* Read-only Address Bar */}
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-stone-200/90 bg-[#f7f5f2] px-3 py-1.5">
          {activeBookmark ? (
            <Lock className="h-3 w-3 shrink-0 text-stone-400" />
          ) : (
            <Globe className="h-3 w-3 shrink-0 text-stone-400" />
          )}
          <input
            type="text"
            readOnly
            aria-label="Address bar"
            value={addressValue}
            className="w-full cursor-default truncate bg-transparent font-mono text-[11.5px] text-stone-600 focus:outline-none"
          />
        </div>

        {activeBookmark && (
          <a
            href={activeBookmark.url}
            target={activeBookmark.url.startsWith('mailto:') ? undefined : '_blank'}
            rel={
              activeBookmark.url.startsWith('mailto:')
                ? undefined
                : 'noopener noreferrer'
            }
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-stone-700 transition hover:border-stone-300 hover:bg-[#faf8f4] hover:text-stone-950"
          >
            <span className="hidden sm:inline">Open in new tab</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-stone-500" />
          </a>
        )}
      </div>

      {/* Main Browser Viewport */}
      <div className="flex-1 overflow-y-auto bg-[#fcfbf9] p-5 sm:p-6 select-text">
        {!activeBookmark ? (
          /* Curated Bookmarks Grid (Start Page) */
          <div className="mx-auto max-w-2xl">
            <div className="mb-4">
              <h1 className="text-base font-semibold tracking-tight text-stone-950">
                Bookmarks
              </h1>
              <p className="mt-0.5 text-xs text-stone-500">
                Curated profiles, contact links, and featured project previews.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {bookmarks.map((item) => (
                <div
                  key={item.id}
                  className="group flex flex-col justify-between rounded-xl border border-stone-200/85 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition hover:border-stone-300 hover:shadow-[0_6px_18px_rgba(36,24,14,0.07)]"
                >
                  <button
                    type="button"
                    onClick={() => handleNavigateCurrentTab(item.id)}
                    className="cursor-pointer text-left focus-visible:outline-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${item.accentSoft}`}
                      >
                        <span
                          style={{ backgroundColor: item.dotColor }}
                          className="h-1.5 w-1.5 rounded-full"
                        />
                        {item.category}
                      </span>
                      <span className="truncate font-mono text-[10.5px] text-stone-400">
                        {item.domain}
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-[13.5px] font-semibold text-stone-900 group-hover:text-[#9a5b3f]">
                      {item.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">
                      {item.subtitle}
                    </p>
                  </button>

                  <div className="mt-3.5 flex items-center justify-between border-t border-stone-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => handleNavigateCurrentTab(item.id)}
                      className="cursor-pointer text-[11.5px] font-medium text-stone-700 hover:text-stone-950"
                    >
                      Preview card
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenNewTab(item.id)}
                        className="cursor-pointer text-[11px] text-stone-400 hover:text-stone-700"
                      >
                        + Tab
                      </button>
                      <a
                        href={item.url}
                        target={
                          item.url.startsWith('mailto:') ? undefined : '_blank'
                        }
                        rel={
                          item.url.startsWith('mailto:')
                            ? undefined
                            : 'noopener noreferrer'
                        }
                        className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#9a5b3f] hover:underline"
                      >
                        <span>Open ↗</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Rich Static Bookmark Preview Card (zero iframes) */
          <div className="mx-auto max-w-2xl">
            <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-[0_8px_28px_rgba(36,24,14,0.06)]">
              {/* Top Accent Header Banner */}
              <div className={`px-6 py-5 text-white ${activeBookmark.accentBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide">
                    {activeBookmark.category}
                  </span>
                  <span className="font-mono text-[11px] text-white/80">
                    {activeBookmark.domain}
                  </span>
                </div>

                <h1 className="mt-3 text-xl font-semibold tracking-tight">
                  {activeBookmark.title}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-white/85 sm:text-[13px]">
                  {activeBookmark.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={activeBookmark.url}
                    target={
                      activeBookmark.url.startsWith('mailto:')
                        ? undefined
                        : '_blank'
                    }
                    rel={
                      activeBookmark.url.startsWith('mailto:')
                        ? undefined
                        : 'noopener noreferrer'
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-900 shadow-xs transition hover:bg-stone-100"
                  >
                    <span>Open in new tab ↗</span>
                  </a>

                  {activeBookmark.emailAddress && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyEmail(activeBookmark.emailAddress)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy address</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Static Preview Stats */}
              {activeBookmark.stats?.length > 0 && (
                <div className="grid grid-cols-3 divide-x divide-stone-100 border-b border-stone-100 bg-[#faf8f5]">
                  {activeBookmark.stats.map((stat) => (
                    <div key={stat.label} className="px-4 py-3 text-center">
                      <div className="text-xs font-semibold text-stone-900 sm:text-sm">
                        {stat.value}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-stone-500">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Featured Preview Items */}
              <div className="p-5 sm:p-6">
                <div className="text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
                  Preview Highlights
                </div>

                <div className="mt-3 space-y-2.5">
                  {activeBookmark.featuredItems.map((entry) => (
                    <div
                      key={entry.name}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/75 bg-[#fcfbf9] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-stone-900">
                          {entry.name}
                        </div>
                        <p className="mt-0.5 text-xs text-stone-500">
                          {entry.detail}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-stone-500">
                        {entry.meta}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => handleNavigateCurrentTab(null)}
                    className="cursor-pointer font-medium text-stone-500 hover:text-stone-900"
                  >
                    ← Back to all bookmarks
                  </button>
                  <a
                    href={activeBookmark.url}
                    target={
                      activeBookmark.url.startsWith('mailto:')
                        ? undefined
                        : '_blank'
                    }
                    rel={
                      activeBookmark.url.startsWith('mailto:')
                        ? undefined
                        : 'noopener noreferrer'
                    }
                    className="inline-flex items-center gap-1 font-medium text-[#9a5b3f] hover:underline"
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
