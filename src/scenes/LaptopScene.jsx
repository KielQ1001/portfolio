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
import BootScreen from '../os/BootScreen'
import DesktopShell from '../os/DesktopShell'

/**
 * Live 3D-Attached Laptop OS Overlay with Pear Boot Sequence & Power-Down:
 * - Pre-mounts DesktopShell underneath so saved localStorage wallpaper, MenuBar, Icons,
 *   and Dock are already rendered when BootScreen crossfades out.
 * - Starts on solid #0a0b0d black matching the 3D powered-off obsidian screen glass
 *   for an invisible WebGL-to-DOM handoff.
 * - Blocks clicks on the desktop until laptopPhase === 'ready'.
 * - Fades cleanly to solid #0a0b0d black (~200ms) on exit before closing the lid.
 */
export default function LaptopScene({
  laptopPhase,
  onBootComplete,
  onBackToDesk,
  screenOverlayRef,
}) {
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

  const isPoweringDown = laptopPhase === 'powering-down'
  const isBooting = laptopPhase === 'booting'
  const isReady = laptopPhase === 'ready'

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-30">
      {/* Single understated white pill button in the top-left corner */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: isPoweringDown ? 0 : 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={onBackToDesk}
        className="pointer-events-auto fixed top-5 left-5 z-40 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-900/10 bg-white/92 px-3.5 py-1.5 text-xs font-medium text-stone-800 shadow-[0_6px_18px_rgba(32,22,14,0.16)] backdrop-blur-md transition hover:bg-white hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-800/30"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-stone-600" strokeWidth={2} />
        <span>Back to desk</span>
      </motion.button>

      {/* Projected DOM viewport locked to the 3D laptop display screen corners */}
      <div
        ref={screenOverlayRef}
        data-slot="os-viewport"
        style={{
          opacity: 0,
          pointerEvents: 'none',
        }}
        className="fixed overflow-hidden rounded-[3px] bg-[#0a0b0d]"
      >
        {/* Pre-mounted DesktopShell (non-interactive until Pear boot crossfade completes) */}
        <div
          className={`h-full w-full ${
            isReady ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <DesktopShell renderApp={renderApp} />
        </div>

        {/* Solid #0a0b0d cover while opening (ensures invisible WebGL -> DOM swap) */}
        {laptopPhase === 'opening' && (
          <div className="absolute inset-0 z-50 bg-[#0a0b0d]" />
        )}

        {/* Crisp ~1.45s Pear Boot Sequence */}
        {isBooting && <BootScreen onComplete={onBootComplete} />}

        {/* Smooth 200ms fade-to-black power-down veil on exit */}
        {isPoweringDown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-50 bg-[#0a0b0d]"
          />
        )}
      </div>
    </div>
  )
}
