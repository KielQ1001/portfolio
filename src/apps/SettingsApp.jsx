import { useState } from 'react'
import { Check, Laptop, Paintbrush } from 'lucide-react'
import { getWallpaperById, wallpapers } from '../data/wallpapers'
import { OS_ICONS } from '../os/osIcons'
import { useWindowManager } from '../os/WindowContext'

const SECTIONS = [
  { id: 'personalization', label: 'Personalization', icon: Paintbrush },
  { id: 'system', label: 'System', icon: Laptop },
]

export default function SettingsApp() {
  const { wallpaperId, setWallpaper } = useWindowManager()
  const [activeSection, setActiveSection] = useState('personalization')

  const activeWallpaper = getWallpaperById(wallpaperId)

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#f3f3f3] text-zinc-900 select-none">
      {/* Windows 11 Settings Left Navigation Pane */}
      <aside
        aria-label="Settings navigation"
        className="flex w-44 shrink-0 flex-col border-r border-zinc-200/90 bg-[#f3f3f3] p-2.5 sm:w-52"
      >
        {/* User Account Header */}
        <div className="mb-3 flex items-center gap-2.5 rounded-md px-2 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0067c0] text-xs font-semibold text-white">
            KQ
          </div>
          <div className="min-w-0">
            <div className="truncate text-[12.5px] font-semibold text-zinc-900">
              Kiel Quinn
            </div>
            <div className="truncate text-[10.5px] text-zinc-500">
              klquinn12@gmail.com
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {SECTIONS.map(({ id, label, icon: Icon }) => {
            const isSelected = activeSection === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`relative flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-[12.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067c0]/40 ${
                  isSelected
                    ? 'bg-black/[0.06] font-medium text-zinc-950'
                    : 'text-zinc-700 hover:bg-black/[0.04]'
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-0.5 w-[3px] rounded-full bg-[#0067c0]"
                  />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isSelected ? 'text-[#0067c0]' : 'text-zinc-500'
                  }`}
                  strokeWidth={1.8}
                />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-auto px-2.5 pt-2 text-[10.5px] text-zinc-400">
          Preferences saved locally
        </div>
      </aside>

      {/* Windows 11 Settings Content Area */}
      <section className="flex-1 overflow-y-auto bg-[#f9f9f9] p-5 sm:p-6">
        {activeSection === 'personalization' && (
          <div className="max-w-xl">
            <h1 className="text-lg font-semibold tracking-tight text-zinc-950">
              Personalization <span className="font-normal text-zinc-400">›</span>{' '}
              Background
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              Choose a stock Windows 11 wallpaper for your desktop. Changes apply
              immediately and persist across reloads.
            </p>

            {/* Live Monitor Wallpaper Preview */}
            <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden rounded-lg border-[3px] border-zinc-900 bg-zinc-900 shadow-sm sm:w-52">
                  <img
                    src={activeWallpaper.imageUrl}
                    alt={activeWallpaper.name}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                  {/* Miniature centered Windows 11 taskbar hint */}
                  <div className="absolute inset-x-0 bottom-0 flex h-3.5 items-center justify-center bg-black/55 backdrop-blur-xs">
                    <div className="flex gap-1">
                      <span className="h-1.5 w-1.5 rounded-[1px] bg-[#60cdff]" />
                      <span className="h-1.5 w-1.5 rounded-[1px] bg-white/70" />
                      <span className="h-1.5 w-1.5 rounded-[1px] bg-white/70" />
                      <span className="h-1.5 w-1.5 rounded-[1px] bg-white/70" />
                    </div>
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[#0067c0]">
                    Current background
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-zinc-950">
                    {activeWallpaper.name}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                    {activeWallpaper.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Selectable Stock Wallpapers Card */}
            <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="text-xs font-semibold text-zinc-900">
                Choose a photo
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {wallpapers.map((wp) => {
                  const isSelected = wp.id === wallpaperId
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setWallpaper(wp.id)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-lg border-2 p-1.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067c0]/50 ${
                        isSelected
                          ? 'border-[#0067c0] bg-[#f4f9ff]'
                          : 'border-zinc-200 bg-white hover:border-zinc-300'
                      }`}
                    >
                      <div className="relative aspect-16/10 w-full overflow-hidden rounded-md bg-zinc-900">
                        <img
                          src={wp.imageUrl}
                          alt={wp.name}
                          loading="lazy"
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                        {isSelected && (
                          <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0067c0] text-white shadow">
                            <Check className="h-3 w-3" strokeWidth={2.5} />
                          </span>
                        )}
                      </div>
                      <span className="mt-1.5 truncate px-1 text-[11.5px] font-medium text-zinc-900">
                        {wp.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'system' && (
          <div className="max-w-xl select-text">
            <h1 className="text-lg font-semibold tracking-tight text-zinc-950">
              System <span className="font-normal text-zinc-400">›</span> About
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              Device specifications and Windows 11 portfolio environment details.
            </p>

            <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-3.5">
                <img
                  src={OS_ICONS.settings}
                  alt=""
                  draggable={false}
                  className="h-10 w-10 object-contain"
                />
                <div>
                  <div className="text-sm font-semibold text-zinc-950">
                    MSI-KIEL-WORKSTATION
                  </div>
                  <div className="text-xs text-zinc-500">
                    Windows 11 Pro · Static Portfolio Edition
                  </div>
                </div>
              </div>

              <dl className="mt-5 divide-y divide-zinc-100 text-xs">
                <div className="flex justify-between py-2.5">
                  <dt className="text-zinc-500">Owner</dt>
                  <dd className="font-medium text-zinc-900">
                    Kiel Quinn · Junior Frontend / React Developer
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-zinc-500">Frontend Stack</dt>
                  <dd className="font-medium text-zinc-900">
                    React 19 · Vite · Tailwind CSS v4
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-zinc-500">3D Desk & Motion</dt>
                  <dd className="font-medium text-zinc-900">
                    React Three Fiber · Framer Motion
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-zinc-500">Storage</dt>
                  <dd className="font-medium text-zinc-900">
                    Browser localStorage (100% static)
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-zinc-500">Content Layer</dt>
                  <dd className="font-mono text-[11px] text-zinc-700">/src/data/</dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
