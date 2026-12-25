# Portfolio OS - Project Rules

## Stack & Constraints
- React (functional components + hooks), Vite, Tailwind CSS, Framer Motion, Lucide icons.
- Strictly static frontend: NO database, NO Express server, NO paid third-party APIs.
- Persist user state (Notes, wallpaper, Dock magnification) in `localStorage` only.
- Store all portfolio content (projects, resume, Finder files, bookmarks) in `/src/data/` as clean JS/JSON modules so content updates never require touching UI logic.
- 3D Scene: Use `three`, `@react-three/fiber`, and `@react-three/drei` strictly inside `/src/scenes/`.
- Lighting & Assets: Use procedural `<Environment>` with `<Lightformer>` panels (no external HDR CDN URLs) so the app stays 100% static and offline-safe.
- Visual Restraint: Minimalist, sunlit studio aesthetic with zero floating label pills, no top/bottom status bars on the desk scene, and no neon/sci-fi glows.

## Folder Boundaries
- `/src/scenes/` — Desk view, Resume modal, Cards modal, Window view
- `/src/os/` — Desktop shell, MenuBar, Dock, WindowFrame, WindowManager state
- `/src/apps/` — Self-contained apps (`Finder`, `Notes`, `Settings`, `Browser`, `Terminal`, `VideoPlayer`)
- `/src/data/` — Static portfolio data and content files

## Verification
- After implementing a feature, run `npm run build` to verify zero bundler/syntax errors before reporting completion.