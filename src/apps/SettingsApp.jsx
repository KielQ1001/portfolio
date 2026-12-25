import { useState } from 'react'
import { Check, Image, Info, PanelBottom } from 'lucide-react'
import { wallpapers } from '../data/wallpapers'
import { useWindowManager } from '../os/WindowContext'

const SECTIONS = [
  { id: 'wallpaper', label: 'Wallpaper', icon: Image },
  { id: 'dock', label: 'Dock', icon: PanelBottom },
  { id: 'about', label: 'About', icon: Info },
]

function WallpaperSwatchPreview({ wallpaper }) {
  const { palette } = wallpaper
  return (
    <div
      style={{ background: wallpaper.backgroundStyle }}
      className="relative h-24 w-full overflow-hidden rounded-lg border border-stone-900/10"
    >
      <svg
        viewBox="0 0 240 140"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M142 140 L142 64 C142 36 165 14 194 14 C223 14 246 36 246 64 L246 140 Z"
          fill={palette.terracotta}
          opacity="0.55"
        />
        <path
          d="M154 140 L154 70 C154 48 172 30 194 30 C216 30 234 48 234 70 L234 140 Z"
          fill={palette.cream}
          opacity="0.45"
        />
        <path
          d="M-8 98 L94 76 L94 140 L-8 140 Z"
          fill={palette.cream}
          opacity="0.72"
        />
        {/* Miniature menu bar & dock hint */}
        <rect x="0" y="0" width="240" height="8" fill="#ffffff" opacity="0.6" />
        <rect x="86" y="122" width="68" height="10" rx="4" fill="#ffffff" opacity="0.55" />
      </svg>
    </div>
  )
}

export default function SettingsApp() {
  const {
    wallpaperId,
    setWallpaper,
    dockMagnification,
    setDockMagnification,
  } = useWindowManager()
  const [activeSection, setActiveSection] = useState('wallpaper')

  return (
    <div className="flex h-full w-full overflow-hidden bg-white text-stone-800 select-none">
      {/* Left Settings Sidebar */}
      <aside
        aria-label="System Settings categories"
        className="flex w-40 shrink-0 flex-col border-r border-stone-900/[0.07] bg-[#f6f3ee]/85 p-2.5 sm:w-44"
      >
        <div className="px-2 pt-1 pb-2 text-[10.5px] font-semibold tracking-wider text-stone-400 uppercase">
          Preferences
        </div>

        <nav className="flex flex-col gap-0.5">
          {SECTIONS.map(({ id, label, icon: Icon }) => {
            const isSelected = activeSection === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/50 ${
                  isSelected
                    ? 'bg-stone-900/[0.08] font-medium text-stone-950'
                    : 'text-stone-600 hover:bg-stone-900/[0.04] hover:text-stone-900'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isSelected ? 'text-[#9a5b3f]' : 'text-stone-500'
                  }`}
                  strokeWidth={1.85}
                />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-stone-900/[0.06] px-2 pt-2.5 text-[10.5px] text-stone-400">
          Saved in localStorage
        </div>
      </aside>

      {/* Right Settings Content Pane */}
      <section className="flex-1 overflow-y-auto bg-[#fcfbf9] p-5 sm:p-6">
        {activeSection === 'wallpaper' && (
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-stone-950">
              Wallpaper
            </h1>
            <p className="mt-0.5 text-xs text-stone-500">
              Choose a calm minimalist backdrop for the desktop shell. Changes apply
              live and save automatically.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {wallpapers.map((wp) => {
                const isSelected = wp.id === wallpaperId
                return (
                  <button
                    key={wp.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setWallpaper(wp.id)}
                    className={`group flex cursor-pointer flex-col rounded-xl border p-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a5b3f]/40 ${
                      isSelected
                        ? 'border-[#9a5b3f] bg-white shadow-[0_6px_18px_rgba(40,28,18,0.08)]'
                        : 'border-stone-200/90 bg-white/80 hover:border-stone-300 hover:bg-white'
                    }`}
                  >
                    <div className="relative w-full">
                      <WallpaperSwatchPreview wallpaper={wp} />
                      {isSelected && (
                        <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 text-white shadow">
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 px-0.5">
                      <div className="text-xs font-semibold text-stone-900">
                        {wp.name}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-stone-500">
                        {wp.description}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {activeSection === 'dock' && (
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-stone-950">
              Dock
            </h1>
            <p className="mt-0.5 text-xs text-stone-500">
              Customize pointer behavior on the bottom application dock.
            </p>

            <div className="mt-4 divide-y divide-stone-200/80 rounded-xl border border-stone-200/85 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div>
                  <div className="text-xs font-semibold text-stone-900">
                    Dock Magnification
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-stone-500">
                    Smoothly enlarge icons as the pointer glides across the Dock.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={dockMagnification}
                  aria-label="Dock Magnification"
                  onClick={() => setDockMagnification(!dockMagnification)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a5b3f]/40 ${
                    dockMagnification ? 'bg-[#9a5b3f]' : 'bg-stone-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${
                      dockMagnification ? 'translate-x-[22px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between px-4 py-3 text-xs text-stone-500">
                <span>Current status</span>
                <span className="font-medium text-stone-800">
                  {dockMagnification ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'about' && (
          <div className="select-text">
            <h1 className="text-sm font-semibold tracking-tight text-stone-950">
              About Portfolio OS
            </h1>
            <p className="mt-0.5 text-xs text-stone-500">
              Minimalist static portfolio environment running locally in your browser.
            </p>

            <div className="mt-4 rounded-xl border border-stone-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-stone-200 bg-[#f6f1ea] text-stone-800">
                  <svg
                    viewBox="0 0 16 16"
                    className="h-5 w-5"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.25 13V7.6C3.25 4.95 5.38 2.8 8 2.8C10.62 2.8 12.75 4.95 12.75 7.6V13"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <circle cx="8" cy="8.2" r="1.4" fill="currentColor" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-semibold text-stone-950">
                    Portfolio OS
                  </div>
                  <div className="text-xs text-stone-500">
                    Static Frontend Edition · Phase 3B
                  </div>
                </div>
              </div>

              <dl className="mt-5 divide-y divide-stone-100 text-xs">
                <div className="flex justify-between py-2">
                  <dt className="text-stone-500">Renderer</dt>
                  <dd className="font-medium text-stone-800">
                    React 19 · Vite · Tailwind CSS
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-stone-500">3D Studio & Motion</dt>
                  <dd className="font-medium text-stone-800">
                    React Three Fiber · Framer Motion
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-stone-500">Persistence</dt>
                  <dd className="font-medium text-stone-800">
                    localStorage only (zero backend)
                  </dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-stone-500">Content Source</dt>
                  <dd className="font-mono text-[11px] text-stone-700">/src/data/</dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
