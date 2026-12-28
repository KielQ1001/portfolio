import { useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  LayoutGrid,
  List,
  Monitor,
  Pin,
  Plus,
  RotateCw,
  Search,
  X,
} from 'lucide-react'
import { filesystemFolders, getFolderById } from '../data/filesystem'
import { OS_ICONS } from '../os/osIcons'
import { useWindowManager } from '../os/WindowContext'

function formatFileLabel(file) {
  if (file.kind === 'preview') return file.title
  return file.title.endsWith('.txt') ? file.title : `${file.title}.txt`
}

export default function FileExplorerApp({
  initialFolder = null,
  bounds,
  titleBar,
}) {
  const { openApp } = useWindowManager()
  const tabSeqRef = useRef(2)
  const [tabs, setTabs] = useState(() => [
    { id: 'exp-1', history: [initialFolder || null], historyIdx: 0 },
  ])
  const [activeTabId, setActiveTabId] = useState('exp-1')
  const [selectedId, setSelectedId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'list'
  const [sortAsc, setSortAsc] = useState(true)

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0]
  const activeFolderId = activeTab.history[activeTab.historyIdx]
  const currentFolder = activeFolderId ? getFolderById(activeFolderId) : null

  const updateActiveTab = (updater) => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === activeTab.id ? updater(tab) : tab)),
    )
  }

  const navigateTo = (folderId) => {
    updateActiveTab((tab) => {
      const next = tab.history.slice(0, tab.historyIdx + 1)
      if (next[next.length - 1] === folderId) return tab
      next.push(folderId)
      return { ...tab, history: next, historyIdx: next.length - 1 }
    })
    setSelectedId(null)
    setSearchQuery('')
  }

  const handleAddTab = () => {
    const id = `exp-${tabSeqRef.current}`
    tabSeqRef.current += 1
    setTabs((prev) => [...prev, { id, history: [null], historyIdx: 0 }])
    setActiveTabId(id)
    setSelectedId(null)
    setSearchQuery('')
  }

  const handleCloseTab = (tabId) => {
    if (tabs.length === 1) {
      setTabs([{ id: tabId, history: [null], historyIdx: 0 }])
      setSelectedId(null)
      setSearchQuery('')
      return
    }
    const idx = tabs.findIndex((t) => t.id === tabId)
    const remaining = tabs.filter((t) => t.id !== tabId)
    setTabs(remaining)
    if (activeTabId === tabId) {
      setActiveTabId(remaining[Math.max(0, idx - 1)]?.id || remaining[0].id)
      setSelectedId(null)
      setSearchQuery('')
    }
  }

  const canBack = activeTab.historyIdx > 0
  const canForward = activeTab.historyIdx < activeTab.history.length - 1
  const canUp = activeFolderId !== null

  const items = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    if (!currentFolder) {
      let list = filesystemFolders.map((folder) => ({
        kind: 'folder',
        id: folder.id,
        name: folder.name,
        subtitle: `${folder.files.length} files`,
        meta: folder.description,
        folder,
      }))
      if (q) {
        // Also surface matching files across all folders when searching from root
        const matchingFiles = filesystemFolders.flatMap((folder) =>
          folder.files
            .filter(
              (f) =>
                f.title.toLowerCase().includes(q) ||
                f.summary.toLowerCase().includes(q),
            )
            .map((file) => ({
              kind: file.kind === 'preview' ? 'pdf' : 'txt',
              id: file.id,
              name: formatFileLabel(file),
              subtitle: folder.name,
              meta: file.date,
              file,
              folderName: folder.name,
            })),
        )
        list = [
          ...list.filter((item) => item.name.toLowerCase().includes(q)),
          ...matchingFiles,
        ]
      }
      return sortAsc
        ? list
        : [...list].sort((a, b) => b.name.localeCompare(a.name))
    }

    let files = currentFolder.files.map((file) => ({
      kind: file.kind === 'preview' ? 'pdf' : 'txt',
      id: file.id,
      name: formatFileLabel(file),
      subtitle: file.role,
      meta: file.date,
      file,
      folderName: currentFolder.name,
    }))

    if (q) {
      files = files.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.file.summary.toLowerCase().includes(q),
      )
    }

    return sortAsc
      ? files
      : [...files].sort((a, b) => b.name.localeCompare(a.name))
  }, [currentFolder, searchQuery, sortAsc])

  const handleOpenItem = (item) => {
    if (item.kind === 'folder') {
      navigateTo(item.id)
      return
    }
    if (item.kind === 'pdf') {
      openApp('pdf', bounds)
      return
    }
    // Open text files inside Windows Notepad preserving full formatted content
    openApp('notepad', bounds, {
      file: item.file,
      folderName: item.folderName,
    })
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#191919] text-zinc-100 select-none">
      {/* Integrated Windows 11 File Explorer Title + Tab Bar (tabs + window caption buttons in one bar) */}
      <div
        {...(titleBar?.dragProps || {})}
        className={`flex h-10 shrink-0 items-end justify-between bg-[#1c1c1c] pl-2 ${
          titleBar?.isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto pt-1.5 pr-3">
          {tabs.map((tab) => {
            const fid = tab.history[tab.historyIdx]
            const folder = fid ? getFolderById(fid) : null
            const isTabActive = tab.id === activeTab.id
            const tabLabel = folder ? folder.name : 'Portfolio'

            return (
              <div
                key={tab.id}
                data-no-drag
                className={`group flex max-w-[190px] min-w-[120px] items-center justify-between gap-2 rounded-t-[7px] px-3 py-1.5 text-[11.5px] transition-colors ${
                  isTabActive
                    ? 'bg-[#242424] font-medium text-zinc-100'
                    : 'bg-transparent text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabId(tab.id)
                    setSelectedId(null)
                    setSearchQuery('')
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left focus-visible:outline-none"
                >
                  <img
                    src={folder ? OS_ICONS.folder : OS_ICONS.explorer}
                    alt=""
                    draggable={false}
                    className="h-3.5 w-3.5 shrink-0 object-contain"
                  />
                  <span className="truncate">{tabLabel}</span>
                </button>

                <button
                  type="button"
                  aria-label={`Close ${tabLabel} tab`}
                  onClick={(event) => {
                    event.stopPropagation()
                    handleCloseTab(tab.id)
                  }}
                  className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-500 transition hover:bg-white/10 hover:text-zinc-100"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            )
          })}

          <button
            type="button"
            onClick={handleAddTab}
            aria-label="New File Explorer tab"
            title="New tab"
            className="mb-1 flex h-6.5 w-6.5 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-400 transition hover:bg-white/[0.08] hover:text-zinc-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right-aligned Windows 11 Minimize / Maximize / Close controls in the same bar */}
        {titleBar?.captionButtons}
      </div>

      {/* Navigation + Breadcrumb Address Bar + Search Box */}
      <div className="flex shrink-0 items-center gap-1.5 border-b border-white/[0.06] bg-[#242424] px-2.5 py-1.5">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={!canBack}
            onClick={() => {
              if (!canBack) return
              updateActiveTab((tab) => ({ ...tab, historyIdx: tab.historyIdx - 1 }))
              setSelectedId(null)
            }}
            aria-label="Back"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-zinc-300 transition hover:bg-white/[0.08] disabled:cursor-default disabled:opacity-35"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canForward}
            onClick={() => {
              if (!canForward) return
              updateActiveTab((tab) => ({ ...tab, historyIdx: tab.historyIdx + 1 }))
              setSelectedId(null)
            }}
            aria-label="Forward"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-zinc-300 transition hover:bg-white/[0.08] disabled:cursor-default disabled:opacity-35"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canUp}
            onClick={() => navigateTo(null)}
            aria-label="Up to Portfolio"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-zinc-300 transition hover:bg-white/[0.08] disabled:cursor-default disabled:opacity-35"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Refresh"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-zinc-300 transition hover:bg-white/[0.08]"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Breadcrumb Address Bar */}
        <div className="flex min-w-0 flex-1 items-center gap-1 rounded-[5px] border border-white/[0.08] bg-[#2c2c2c] px-2.5 py-1 text-[11.5px] text-zinc-200">
          <Monitor className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <ChevronRight className="h-3 w-3 shrink-0 text-zinc-500" />
          <button
            type="button"
            onClick={() => navigateTo(null)}
            className="cursor-pointer rounded px-1 py-0.5 text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
          >
            This PC
          </button>
          <ChevronRight className="h-3 w-3 shrink-0 text-zinc-500" />
          <button
            type="button"
            onClick={() => navigateTo(null)}
            className={`cursor-pointer rounded px-1 py-0.5 transition hover:bg-white/[0.08] ${
              !currentFolder ? 'font-medium text-white' : 'text-zinc-300'
            }`}
          >
            Portfolio
          </button>
          {currentFolder && (
            <>
              <ChevronRight className="h-3 w-3 shrink-0 text-zinc-500" />
              <span className="truncate px-1 font-medium text-white">
                {currentFolder.name}
              </span>
            </>
          )}
        </div>

        {/* Search Input */}
        <div className="hidden w-44 shrink-0 items-center gap-1.5 rounded-[5px] border border-white/[0.08] bg-[#2c2c2c] px-2.5 py-1 sm:flex">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={`Search ${currentFolder ? currentFolder.name : 'Portfolio'}`}
            aria-label="Search files"
            className="w-full bg-transparent text-[11.5px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Windows 11 Command Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] bg-[#1f1f1f] px-3 py-1.5 text-[11.5px] text-zinc-300">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openApp('notepad', bounds, { createNew: true })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 transition hover:bg-white/[0.08] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5 text-[#60cdff]" />
            <span>New</span>
          </button>

          <div className="mx-1 h-4 w-px bg-white/10" />

          <button
            type="button"
            onClick={() => setSortAsc((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 transition hover:bg-white/[0.08] hover:text-white"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
            <span>Sort</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === 'grid' ? 'list' : 'grid'))
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 transition hover:bg-white/[0.08] hover:text-white"
          >
            {viewMode === 'grid' ? (
              <LayoutGrid className="h-3.5 w-3.5 text-zinc-400" />
            ) : (
              <List className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span>View</span>
          </button>
        </div>

        <span className="hidden text-[11px] text-zinc-500 sm:inline">
          Click a folder to open · Click a .txt file to view in Notepad
        </span>
      </div>

      {/* Main Split Pane: Quick Access Sidebar + Folder/File Canvas */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Navigation Tree (matching Folder_example.png) */}
        <aside
          aria-label="Quick access"
          className="flex w-44 shrink-0 flex-col overflow-y-auto border-r border-white/[0.07] bg-[#1c1c1c] p-2 sm:w-48"
        >
          <div className="mb-1.5 flex items-center gap-2 px-2 py-1 text-[11.5px] font-medium text-zinc-300">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0078d4] text-[9px] font-bold text-white">
              K
            </span>
            <span className="truncate">kiel - Personal</span>
          </div>

          <button
            type="button"
            onClick={() => navigateTo(null)}
            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-[12px] transition-colors ${
              activeFolderId === null
                ? 'bg-white/[0.1] font-medium text-white'
                : 'text-zinc-300 hover:bg-white/[0.06]'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <img
                src={OS_ICONS.explorer}
                alt=""
                draggable={false}
                className="h-4 w-4 shrink-0 object-contain"
              />
              <span className="truncate">Portfolio</span>
            </span>
            <Pin className="h-3 w-3 shrink-0 rotate-45 text-zinc-500" />
          </button>

          <div className="mt-1 space-y-0.5">
            {filesystemFolders.map((folder) => {
              const isSelected = activeFolderId === folder.id
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => navigateTo(folder.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                    isSelected
                      ? 'bg-white/[0.1] font-medium text-white'
                      : 'text-zinc-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <img
                      src={OS_ICONS.folder}
                      alt=""
                      draggable={false}
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                    <span className="truncate">{folder.name}</span>
                  </span>
                  <Pin className="h-3 w-3 shrink-0 rotate-45 text-zinc-500" />
                </button>
              )
            })}
          </div>

          <div className="my-2.5 border-t border-white/[0.07]" />

          <button
            type="button"
            onClick={() => navigateTo(null)}
            className="flex w-full cursor-pointer items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-[12px] text-zinc-300 transition hover:bg-white/[0.06]"
          >
            <Monitor className="h-3.5 w-3.5 shrink-0 text-[#60cdff]" />
            <span>This PC</span>
          </button>

          <button
            type="button"
            onClick={() => openApp('recycle', bounds)}
            className="flex w-full cursor-pointer items-center gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-[12px] text-zinc-300 transition hover:bg-white/[0.06]"
          >
            <img
              src={OS_ICONS.recycle}
              alt=""
              draggable={false}
              className="h-3.5 w-3.5 shrink-0 object-contain brightness-0 invert opacity-85"
            />
            <span>Recycle Bin</span>
          </button>
        </aside>

        {/* Right File & Folder Canvas */}
        <section className="flex-1 overflow-y-auto bg-[#191919] p-4">
          {items.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-zinc-500">
              No items match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
              {items.map((item) => {
                const isSelected = selectedId === item.id
                const iconSrc =
                  item.kind === 'folder'
                    ? OS_ICONS.folder
                    : item.kind === 'pdf'
                      ? OS_ICONS.pdf
                      : OS_ICONS.notepad

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id)
                      handleOpenItem(item)
                    }}
                    className={`group flex cursor-pointer flex-col items-center gap-1.5 rounded-[6px] border px-2.5 py-3 text-center transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#60cdff]/60 ${
                      isSelected
                        ? 'border-[#60cdff]/45 bg-[#60cdff]/12'
                        : 'border-transparent hover:border-white/10 hover:bg-white/[0.06]'
                    }`}
                  >
                    <img
                      src={iconSrc}
                      alt=""
                      draggable={false}
                      className="h-12 w-12 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.4)] transition-transform duration-150 group-hover:scale-[1.04]"
                    />
                    <span className="line-clamp-2 w-full text-[11.5px] leading-snug text-zinc-100">
                      {item.name}
                    </span>
                    <span className="truncate w-full text-[10px] text-zinc-500">
                      {item.subtitle}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="space-y-0.5">
              <div className="grid grid-cols-12 border-b border-white/[0.07] px-3 py-1.5 text-[11px] font-medium text-zinc-400">
                <span className="col-span-6">Name</span>
                <span className="col-span-3">Type</span>
                <span className="col-span-3 text-right">Date / Info</span>
              </div>
              {items.map((item) => {
                const isSelected = selectedId === item.id
                const iconSrc =
                  item.kind === 'folder'
                    ? OS_ICONS.folder
                    : item.kind === 'pdf'
                      ? OS_ICONS.pdf
                      : OS_ICONS.notepad

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id)
                      handleOpenItem(item)
                    }}
                    className={`grid w-full cursor-pointer grid-cols-12 items-center rounded-[5px] px-3 py-2 text-left text-[12px] transition-colors ${
                      isSelected
                        ? 'bg-[#60cdff]/15 text-white'
                        : 'text-zinc-200 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="col-span-6 flex min-w-0 items-center gap-2.5 pr-2">
                      <img
                        src={iconSrc}
                        alt=""
                        draggable={false}
                        className="h-4.5 w-4.5 shrink-0 object-contain"
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="col-span-3 truncate text-[11px] text-zinc-400">
                      {item.kind === 'folder'
                        ? 'File folder'
                        : item.kind === 'pdf'
                          ? 'PDF Document'
                          : 'Text Document'}
                    </span>
                    <span className="col-span-3 truncate text-right text-[11px] text-zinc-500">
                      {item.kind === 'folder' ? item.subtitle : item.meta}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom File Explorer Status Bar */}
      <footer className="flex h-6 shrink-0 items-center justify-between border-t border-white/[0.07] bg-[#1c1c1c] px-3 text-[11px] text-zinc-400">
        <span>
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`cursor-pointer rounded p-0.5 ${
              viewMode === 'list' ? 'bg-white/12 text-white' : 'hover:text-zinc-200'
            }`}
          >
            <List className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Icons view"
            className={`cursor-pointer rounded p-0.5 ${
              viewMode === 'grid' ? 'bg-white/12 text-white' : 'hover:text-zinc-200'
            }`}
          >
            <LayoutGrid className="h-3 w-3" />
          </button>
        </div>
      </footer>
    </div>
  )
}
