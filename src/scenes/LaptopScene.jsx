import { useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import AppPlaceholder from '../apps/AppPlaceholder'
import BrowserApp from '../apps/BrowserApp'
import FinderApp from '../apps/FinderApp'
import NotesApp from '../apps/NotesApp'
import SettingsApp from '../apps/SettingsApp'
import DesktopShell from '../os/DesktopShell'

export default function LaptopScene({ onBackToDesk, onOpenResume }) {
  const renderApp = useCallback((win) => {
    switch (win.appId) {
      case 'finder':
        return (
          <FinderApp
            key={
              win.launchParams?.folderId
                ? `finder-${win.launchNonce}`
                : 'finder-default'
            }
            initialFolder={win.launchParams?.folderId || 'about'}
          />
        )
      case 'notes':
        return <NotesApp />
      case 'settings':
        return <SettingsApp />
      case 'browser':
        return <BrowserApp />
      default:
        return <AppPlaceholder appId={win.appId} appName={win.appName} />
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="no-print fixed inset-0 z-30 flex items-center justify-center bg-[#ede4d8]/22 p-4 backdrop-blur-md sm:p-8"
    >
      {/* Single understated white pill button in the top-left corner */}
      <button
        type="button"
        onClick={onBackToDesk}
        className="absolute top-5 left-5 z-40 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-900/10 bg-white/92 px-3.5 py-1.5 text-xs font-medium text-stone-800 shadow-[0_6px_18px_rgba(32,22,14,0.12)] backdrop-blur-md transition hover:bg-white hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-800/30"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-stone-600" strokeWidth={2} />
        <span>Back to desk</span>
      </button>

      {/* Sleek centered laptop display frame */}
      <div className="relative flex h-[84vh] max-h-[780px] w-full max-w-[1220px] flex-col items-center justify-center">
        <div className="relative flex h-full w-full flex-col rounded-[22px] border border-white/40 bg-[#1f1e1d] p-[10px] shadow-[0_32px_90px_rgba(28,19,12,0.38),0_10px_28px_rgba(28,19,12,0.18)] ring-1 ring-black/25 sm:rounded-[26px] sm:p-[13px]">
          {/* Minimal camera dot in top bezel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[5px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-stone-700/90"
          />

          {/* Inner macOS Display Viewport */}
          <div
            data-slot="os-viewport"
            className="relative flex-1 overflow-hidden rounded-[12px] bg-[#efe6da] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.18)] sm:rounded-[14px]"
          >
            <DesktopShell onOpenResume={onOpenResume} renderApp={renderApp} />
          </div>
        </div>

        {/* Subtle anodized aluminum lower lip */}
        <div
          aria-hidden="true"
          className="h-2.5 w-[90%] rounded-b-2xl bg-gradient-to-b from-[#d8d3cc] via-[#bfb9b0] to-[#9b958c] shadow-[0_12px_24px_rgba(28,19,12,0.22)]"
        />
      </div>
    </motion.div>
  )
}
