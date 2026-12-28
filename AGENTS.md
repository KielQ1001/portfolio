# Portfolio OS - Project Rules

## Stack & Constraints
- React (functional components + hooks), Vite, Tailwind CSS, Framer Motion, Lucide icons, Fuse.js.
- Strictly static frontend: NO database, NO Express server, NO paid third-party APIs.
- Route all `/public` asset paths through `src/utils/assetUrl.js` (`import.meta.env.BASE_URL`) so the site resolves cleanly under a GitHub Pages subpath (`/portfolio/`).
- Persist user state (Notepad scratchpads, selected Windows 11 wallpaper) in `localStorage` only.
- Store all portfolio content (projects, resume, certificates, contact info, File Explorer entries, Chrome bookmarks, PowerShell Q&A, Recycle Bin artifacts, wallpapers) in `/src/data/` as clean JS/JSON modules so content updates never require touching UI logic.
- 3D Scene: Use `three`, `@react-three/fiber`, `@react-three/drei`, and `@react-three/postprocessing` strictly inside `/src/scenes/`.
- Lighting & Assets: Use local PBR textures in `/public/textures/`, auto-normalized GLTF/GLB props in `/public/models/`, Windows 11 OS icons in `/public/os-icons/`, stock Windows 11 wallpapers in `/public/wallpaper/`, and procedural `<Environment>` with `<Lightformer>` panels (no external HDR/CDN URLs) so the app stays 100% static and offline-safe.
- Visual Restraint & Aesthetic: Sunlit/moody study overlooking a curved 3D panoramic cyclorama (`BondiCoastline.jsx` with clean Morning/Day/Golden Hour/Night photographic shader grading, synced to live Sydney `Australia/Sydney` time via the interactive **Wall Clock** and `T` shortcut): seamless world-space UV white plank walls, lacquered cherry wood desk, matte woven denim mat, closed-to-open hinged 3D laptop (`laptop.glb`) with powered-off obsidian glass and MSI / Windows 11 boot sequence, porcelain mug, smoke-veneer transom sash window with clear low-glare glass, Desk Lamp (`desk_lamp.glb`, strictly off during daylight, 2700K bulb-origin pool at dusk/night), interactive spinning Fidget Spinner (`fidget_spinner__hand_spinner`), Potted Plant, interactive framed Coursera Certificates (`picture_frame.glb`), and interactive **Executive Pen** (`the_pen.glb`) opening the minimal warm paper-white **Contact Card** (`ContactCard.jsx` / `contactData.js`) above the pen. Zero floating label pills, no top/bottom status bars on the desk scene, and no neon/sci-fi glows.

## Folder Boundaries
- `/src/scenes/` — 3D study Desk view (`/desk3d/` with `BondiCoastline.jsx`, physical 3D zoomable `ResumeProp`, `CertificateFrameProp`, hinged `LaptopProp`, `DeskProps`), `LaptopScene` live Windows 11 OS projection overlay, and `ContactCard.jsx`
- `/src/os/` — Windows 11 DesktopShell, Taskbar & Start Menu, DesktopIcons, WindowFrame, WindowContext, BootScreen (MSI), `osIcons.js`, and `appRegistry.js`
- `/src/apps/` — Self-contained Windows 11 apps (`FileExplorerApp`, `ChromeApp`, `NotepadApp`, `PowerShellApp`, `MediaPlayerApp`, `SettingsApp`, `PdfViewerApp`, `RecycleBinApp`, `ResumeDocument`)
- `/src/data/` — Static portfolio data and content files (`resumeData.js`, `contactData.js`, `filesystem.js`, `bookmarks.js`, `certificates.js`, `terminalQA.js`, `trashItems.js`, `wallpapers.js`)

## Verification
- After implementing a feature, run `npm run lint` and `npm run build` to verify zero errors before reporting completion.
