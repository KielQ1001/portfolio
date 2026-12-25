# Portfolio OS - Project Rules

## Stack & Constraints
- React (functional components + hooks), Vite, Tailwind CSS, Framer Motion, Lucide icons, Fuse.js.
- Strictly static frontend: NO database, NO Express server, NO paid third-party APIs.
- Persist user state (Notes, wallpaper, Dock magnification) in `localStorage` only.
- Store all portfolio content (projects, resume, contact info, Finder files, bookmarks, terminal Q&A, trash artifacts) in `/src/data/` as clean JS/JSON modules so content updates never require touching UI logic.
- 3D Scene: Use `three`, `@react-three/fiber`, `@react-three/drei`, and `@react-three/postprocessing` strictly inside `/src/scenes/`.
- Lighting & Assets: Use local PBR textures in `/public/textures/` (OpenGL normal maps only, SRGB on color maps, linear on data maps, no displacement maps), auto-normalized GLTF props in `/public/models/`, and procedural `<Environment>` with `<Lightformer>` panels (no external HDR CDN URLs) so the app stays 100% static and offline-safe.
- Visual Restraint & Aesthetic: Sunlit/moody architectural study (white plank walls, lacquered cherry wood desk, matte woven denim mat, brushed metallic closed-to-open hinged laptop with live projected OS screen, porcelain mug, smoke-veneer London sash window overlooking a live 3D skyline, auto-normalized GLTF props including Lantern, Bronze Whale, Potted Plant, Stationery Supplies, Picture Frame, and Wall Clock). Zero floating label pills, no top/bottom status bars on the desk scene, and no neon/sci-fi glows.

## Folder Boundaries
- `/src/scenes/` — 3D study Desk view (`/desk3d/` with physical 3D zoomable Resume pickup, hinged Laptop, live skyline), Laptop OS projection overlay, Stationery Contact Card
- `/src/os/` — Desktop shell, MenuBar, Dock, WindowFrame, WindowManager state
- `/src/apps/` — Self-contained apps (`Finder`, `Notes`, `Settings`, `Browser`, `Preview`, `Terminal`, `QuickTime`, `Trash`)
- `/src/data/` — Static portfolio data and content files (single source of truth in `resumeData.js` & `contactData.js`)

## Verification
- After implementing a feature, run `npm run build` to verify zero bundler/syntax errors before reporting completion.
