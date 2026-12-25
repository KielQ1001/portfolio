import {
  FileText,
  FolderOpen,
  Globe,
  Info,
  PlayCircle,
  Settings,
  Terminal,
  Trash2,
} from 'lucide-react'

const APP_META = {
  finder: {
    icon: FolderOpen,
    subtitle: 'Local portfolio files, projects, and documents.',
    accent: 'bg-sky-50 text-sky-700 border-sky-200/80',
  },
  browser: {
    icon: Globe,
    subtitle: 'Curated bookmarks, case studies, and interactive previews.',
    accent: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  notes: {
    icon: FileText,
    subtitle: 'Persistent local notes stored directly in localStorage.',
    accent: 'bg-orange-50 text-orange-800 border-orange-200/80',
  },
  terminal: {
    icon: Terminal,
    subtitle: 'Interactive portfolio shell with custom static commands.',
    accent: 'bg-stone-100 text-stone-700 border-stone-200',
  },
  quicktime: {
    icon: PlayCircle,
    subtitle: 'Project walkthroughs and product demo reels.',
    accent: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
  settings: {
    icon: Settings,
    subtitle: 'Wallpaper picker, Dock magnification, and system preferences.',
    accent: 'bg-stone-100 text-stone-700 border-stone-200',
  },
  about: {
    icon: Info,
    subtitle: 'System overview, engineering craft, and studio notes.',
    accent: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  trash: {
    icon: Trash2,
    subtitle: 'Archived sketches and discarded drafts.',
    accent: 'bg-stone-100 text-stone-600 border-stone-200',
  },
}

export default function AppPlaceholder({ appId, appName }) {
  const meta = APP_META[appId] || APP_META.finder
  const Icon = meta.icon

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#fcfbf9] p-6 text-stone-800 select-text">
      <div className="mx-auto my-auto flex max-w-sm flex-col items-center text-center">
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border shadow-xs ${meta.accent}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <h2 className="text-base font-semibold tracking-tight text-stone-900">
          {appName} — Phase 4 placeholder
        </h2>

        <p className="mt-1.5 text-xs leading-relaxed text-stone-500">
          {meta.subtitle}
        </p>

        {/* Minimal structural skeleton preview */}
        <div className="mt-6 w-full space-y-2 rounded-xl border border-stone-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="h-2.5 w-1/3 rounded-full bg-stone-200/90" />
          <div className="h-2 w-full rounded-full bg-stone-100" />
          <div className="h-2 w-4/5 rounded-full bg-stone-100" />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-stone-200/70 pt-3 text-[11px] text-stone-400">
        <span>/src/apps/{appId}</span>
        <span>Ready for Phase 4</span>
      </div>
    </div>
  )
}
