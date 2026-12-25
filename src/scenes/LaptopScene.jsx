import { useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import AppPlaceholder from '../apps/AppPlaceholder'
import BrowserApp from '../apps/BrowserApp'
import FinderApp from '../apps/FinderApp'
import NotesApp from '../apps/NotesApp'
import PreviewApp from '../apps/PreviewApp'
import QuickTimeApp from '../apps/QuickTimeApp'
import SettingsApp from '../apps/SettingsApp'
import TerminalApp from '../apps/TerminalApp'
import TrashApp from '../apps/TrashApp'
import DesktopShell from '../os/DesktopShell'

/**
 * Live 3D-Attached Laptop OS Overlay:
 * - No opaque blurred modal backdrop — the live 3D brushed-metal bezel, keyboard lip,
 *   cherry wood desk, lantern glow, and window stay visible around all edges.
 * - `screenOverlayRef` is positioned every frame by LaptopProp's 3D->2D corner projection
 *   so the interactive macOS Desktop Shell sits razor-sharp inside the physical 3D screen.
 */
export default function LaptopScene({ onBackToDesk, screenOverlayRef }) {
  const renderApp = useCallback((win, bounds) => {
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
            bounds={bounds}
          />
        )
      case 'notes':
        return <NotesApp />
      case 'settings':
        return <SettingsApp />
      case 'browser':
        return <BrowserApp />
      case 'preview':
        return <PreviewApp />
      case 'terminal':
        return <TerminalApp bounds={bounds} />
      case 'quicktime':
        return <QuickTimeApp />
      case 'trash':
        return <TrashApp />
      default:
        return <AppPlaceholder appId={win.appId} appName={win.appName} />
    }
  }, [])

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-30">
      {/* Single understated white pill button in the top-left corner */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={onBackToDesk}
        className="pointer-events-auto fixed top-5 left-5 z-40 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-900/10 bg-white/92 px-3.5 py-1.5 text-xs font-medium text-stone-800 shadow-[0_6px_18px_rgba(32,22,14,0.16)] backdrop-blur-md transition hover:bg-white hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-800/30"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-stone-600" strokeWidth={2} />
        <span>Back to desk</span>
      </motion.button>

      {/* Razor-sharp DOM Desktop Shell projected directly into the physical 3D laptop display */}
      <div
        ref={screenOverlayRef}
        data-slot="os-viewport"
        style={{
          opacity: 0,
          pointerEvents: 'none',
          transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="fixed overflow-hidden rounded-[6px] bg-[#efe6da] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.2)]"
      >
        <DesktopShell renderApp={renderApp} />
      </div>
    </div>
  )
}
