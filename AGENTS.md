# Portfolio OS - Project Rules

## Stack & Constraints
- React (functional components + hooks), Vite, Tailwind CSS, Framer Motion, Lucide icons, Fuse.js.
- Strictly static frontend: NO database, NO Express server, NO paid third-party APIs.
- Persist user state (Notes, wallpaper, Dock magnification) in `localStorage` only.
- Store all portfolio content (projects, resume, contact info, Finder files, bookmarks, terminal Q&A, trash artifacts) in `/src/data/` as clean JS/JSON modules so content updates never require touching UI logic.
- 3D Scene: Use `three`, `@react-three/fiber`, `@react-three/drei`, and `@react-three/postprocessing` strictly inside `/src/scenes/`.
- Lighting & Assets: Use local PBR textures in `/public/textures/` (including `/textures/bondi-panorama.jpg` mapped to a curved 3D panoramic cyclorama with custom time-of-day GLSL shading, OpenGL normal maps only, SRGB on color maps, linear on data maps, no displacement maps), auto-normalized GLTF props in `/public/models/`, and procedural `<Environment>` with `<Lightformer>` panels (no external HDR/CDN URLs) so the app stays 100% static and offline-safe.
- Visual Restraint & Aesthetic: Sunlit/moody study overlooking a curved 3D panoramic cyclorama (`BondiCoastline.jsx` with clean Morning/Day/Golden Hour/Night photographic shader grading, synced to live Sydney `Australia/Sydney` time via the interactive **Wall Clock** and `T` shortcut): seamless world-space UV white plank walls, lacquered cherry wood desk, matte woven denim mat, brushed metallic closed-to-open hinged laptop with powered-off obsidian glass and Pear boot sequence, porcelain mug, smoke-veneer transom sash window with clear low-glare glass, Desk Lamp (`desk_lamp.glb`, strictly off during daylight, 2700K pool at dusk/night), Fidget Spinner (`fidget_spinner__hand_spinner`), Potted Plant, Fancy Picture Frame, and interactive **Executive Pen** (`the_pen.glb`) opening the minimal warm paper-white **Contact Card** (`ContactCard.jsx` / `contactData.js`). Zero floating label pills, no top/bottom status bars on the desk scene, and no neon/sci-fi glows.

## Folder Boundaries
- `/src/scenes/` — 3D coastal study Desk view (`/desk3d/` with `BondiCoastline.jsx`, physical 3D zoomable `ResumeProp`, hinged `LaptopProp`, `DeskProps` including Wall Clock & Stationery), `LaptopScene` live OS projection overlay, and `ContactCard.jsx`
- `/src/os/` — Desktop shell, MenuBar, Dock, WindowFrame, WindowManager state
- `/src/apps/` — Self-contained apps (`Finder`, `Notes`, `Settings`, `Browser`, `Preview`, `Terminal`, `QuickTime`, `Trash`)
- `/src/data/` — Static portfolio data and content files (single source of truth in `resumeData.js` & `contactData.js`)

## Verification
- After implementing a feature, run `npm run build` to verify zero bundler/syntax errors before reporting completion.
