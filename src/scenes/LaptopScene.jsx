import { Suspense, lazy, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import AppPlaceholder from '../apps/AppPlaceholder'
import BootScreen from '../os/BootScreen'
import DesktopShell from '../os/DesktopShell'

// Code-split individual Windows 11 apps so each chunk (including Fuse.js & Settings thumbnails) loads on demand
const FileExplorerApp = lazy(() => import('../apps/FileExplorerApp'))
const ChromeApp = lazy(() => import('../apps/ChromeApp'))
const NotepadApp = lazy(() => import('../apps/NotepadApp'))
const PowerShellApp = lazy(() => import('../apps/PowerShellApp'))
const MediaPlayerApp = lazy(() => import('../apps/MediaPlayerApp'))
const SettingsApp = lazy(() => import('../apps/SettingsApp'))
const PdfViewerApp = lazy(() => import('../apps/PdfViewerApp'))
const RecycleBinApp = lazy(() => import('../apps/RecycleBinApp'))

function AppLoadingFallback({ theme }) {
  return (
    <div
      className={`flex h-full w-full items-center justify-center text-xs ${
        theme === 'dark'
          ? 'bg-[#191919] text-zinc-400'
          : 'bg-white text-zinc-400'
      }`}
    >
      Loading...
    </div>
  )
}

/**
 * Live 3D-Attached Windows 11 Laptop OS Overlay with MSI Boot Sequence & Power-Down:
 * - Lazy-loaded as its own chunk (preloaded on laptop hover) so initial desk load stays lean.
 * - Pre-mounts DesktopShell underneath so saved localStorage wallpaper, desktop shortcuts,
 *   and Windows 11 Taskbar are already rendered when BootScreen crossfades out.
 * - Starts on solid #0a0b0d black matching the 3D powered-off obsidian screen glass.
 */
export default function LaptopScene({
  laptopPhase,
  onBootComplete,
  onBackToDesk,
  screenOverlayRef,
}) {
  const renderApp = useCallback((win, bounds, titleBar) => {
    let content
    switch (win.appId) {
      case 'explorer':
        content = (
          <FileExplorerApp
            key={
              win.launchParams?.folderId
                ? `explorer-${win.launchNonce}`
                : 'explorer-default'
            }
            initialFolder={win.launchParams?.folderId || null}
            bounds={bounds}
            titleBar={titleBar}
          />
        )
        break
      case 'chrome':
        content = <ChromeApp titleBar={titleBar} />
        break
      case 'notepad':
        content = (
          <NotepadApp
            incomingFile={win.launchParams || null}
            launchNonce={win.launchNonce || 0}
            titleBar={titleBar}
          />
        )
        break
      case 'powershell':
        content = <PowerShellApp bounds={bounds} />
        break
      case 'media':
        content = <MediaPlayerApp />
        break
      case 'settings':
        content = <SettingsApp />
        break
      case 'pdf':
        content = <PdfViewerApp />
        break
      case 'recycle':
        content = <RecycleBinApp />
        break
      default:
        content = <AppPlaceholder appId={win.appId} appName={win.appName} />
    }

    const isDark =
      win.appId === 'explorer' ||
      win.appId === 'powershell' ||
      win.appId === 'media' ||
      win.appId === 'pdf' ||
      win.appId === 'recycle'

    return (
      <Suspense fallback={<AppLoadingFallback theme={isDark ? 'dark' : 'light'} />}>
        {content}
      </Suspense>
    )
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
        {/* Pre-mounted DesktopShell (non-interactive until MSI boot crossfade completes) */}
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

        {/* Crisp ~1.45s MSI / Windows 11 Boot Sequence */}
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
