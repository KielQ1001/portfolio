export const filesystemFolders = [
  {
    id: 'about',
    name: 'About',
    icon: 'User',
    description: 'Background, engineering approach, and current focus.',
    files: [
      {
        id: 'about-bio',
        title: 'Welcome & Bio',
        date: 'Updated 2026',
        role: 'Aspiring Software Engineer',
        tags: ['Profile', 'Sydney', 'Open to Remote'],
        summary:
          'Product-minded software engineer with 1.5 years of experience designing fast and tactile web applications.',
        body: [
          "Hi — I’m Kiel Quinn. I am self-taught junior software engineer boldy trying to break into this competitive market",
          "Over the past 2 years I’ve spent every spare moment learning to program through self-lead online courses and real-world projects. During my learning I've used lots of AI (obviously). To ensure I'm learning more than CTRL + C -> CTRL + V, however, I've always started a LLM chat with something to the effect of 'Act as socratic mentor, don't give me any answers, ask me leading questions, point me to the documents'",
        ],
        highlights: [
          "Curious and accustomed to spiralling down rabit holes of MDN documentation",
          'Comfortable owning the full product slice from architecture & API design to final micro-interaction polish',
          'Passionate about local-first web apps, static-site craft, and thoughtful developer tooling',
        ],
        links: [
          { label: 'GitHub Profile', url: 'https://github.com/KielQ1001' },
          { label: 'LinkedIn', url: 'www.linkedin.com/in/kiel-quinn-16a813310' },
          { label: 'Email Kiel', url: 'mailto:klquinn12@gmail.com' },
        ],
      },
      {
        id: 'about-philosophy',
        title: 'Craft & Engineering Principles',
        date: '2026',
        role: 'Working Notes',
        tags: ['Architecture', 'Design Systems', 'UX'],
        summary:
          'Four principles I rely on when designing interfaces and scaling frontend codebases.',
        body: [
          'Good software feels quiet. It respects attention, keeps visual chrome minimal, and makes the next action obvious without walls of instruction.',
          'Under the hood, I favor explicit data flow, small composable modules, and clean separation between content and presentation so projects stay easy to evolve years after launch.',
        ],
        highlights: [
          'Content decoupled from UI: copy and portfolio data stay cleanly isolated in /src/data/',
          'Restrained motion: damped physics and crisp easing curves over decorative bounce',
          'Accessibility by default: keyboard navigation, focus rings, and readable contrast first',
        ],
        links: [],
      },
      {
        id: 'about-now',
        title: 'Now & Availability',
        date: '2026',
        role: 'Current Focus',
        tags: ['Availability', 'Consulting', 'Full-Time'],
        summary:
          'Currently exploring Junior Frontend & Full-stack Engineering roles on product-led teams.',
        body: [
          'I’m actively looking for my next team building thoughtful software — especially developer tools, creative canvases, AI-assisted workspaces, or design-forward consumer products.',
          "Outside of coding I do self lead study and I'm looking to begin a CompSci bachelors next year. Otherwise I like to read and I enjoy the gym.",
        ],
        highlights: [
          'Based in London and moving to Sydney in Feb 2027 — open to hybrid or remote collaborations',
          'Available for technical conversations, architecture walkthroughs, and portfolio reviews',
        ],
        links: [
          { label: 'Send an Email', url: 'mailto:klquinn12@gmail.com' },
        ],
      },
      {
        id: 'about-resume-pdf',
        kind: 'preview',
        title: 'Kie_Quinn_Resume.pdf',
        date: 'PDF · 1 Page',
        role: 'Curriculum Vitae · Opens in Preview',
        tags: ['Resume', 'PDF', 'Printable'],
        summary:
          'Full single-page engineering resume rendered from /src/data/resumeData.js. Click to open directly in macOS Preview.',
        body: [],
        highlights: [],
        links: [],
      },
    ],
  },
  {
    id: 'career',
    name: 'Career',
    icon: 'Briefcase',
    description: 'Roles, impact, and leadership across engineering teams.',
    files: [
      {
        id: 'career-northstar',
        title: 'Northstar Studio',
        date: '2023 — Present',
        role: 'Senior Frontend Engineer · San Francisco, CA',
        tags: ['React', 'TypeScript', 'Design Systems', 'Performance'],
        summary:
          'Architected a modular web workspace serving 140K+ monthly active creators with sub-50ms interaction latency.',
        body: [
          'Joined Northstar Studio to lead the core workspace shell and establish a shared design-engineering foundation across four product squads.',
          'Built our internal component primitives, keyboard command framework, and motion token library while driving end-to-end rendering performance across complex multi-pane layouts.',
        ],
        highlights: [
          'Reduced UI regression defects by 42% through a shared accessible component kit',
          'Cut initial bundle load time by 38% via route/feature splitting and rendering profiler audits',
          'Mentored 4 engineers on React state architecture, testing ergonomics, and visual polish',
        ],
        links: [
          { label: 'Northstar Studio', url: 'https://example.dev/northstar' },
        ],
      },
      {
        id: 'career-kestrel',
        title: 'Kestrel Labs',
        date: '2021 — 2023',
        role: 'Software Engineer · Seattle, WA',
        tags: ['Collaborative UI', 'Canvas', 'Local-First'],
        summary:
          'Built real-time collaborative canvas workflows and keyboard-first productivity tools for engineering teams.',
        body: [
          'Worked in a tight product-engineering trio shipping interactive whiteboarding, structured docs, and optimistic offline-ready client state.',
          'Partnered closely with design leads to iterate through live browser prototypes directly with early design-partner teams.',
        ],
        highlights: [
          'Engineered client-side state persistence and conflict-free optimistic UI updates',
          'Designed a unified command palette adopted by 78% of daily active power users',
          'Shipped 12+ major workflow launches with zero P0 client incidents',
        ],
        links: [],
      },
      {
        id: 'career-harbor',
        title: 'Harbor Digital',
        date: '2019 — 2021',
        role: 'Junior Web Developer · Portland, OR',
        tags: ['JavaScript', 'CSS', 'Data Visualization', 'CI/CD'],
        summary:
          'Delivered accessible static web platforms and interactive data storytelling for climate and education partners.',
        body: [
          'Started my career crafting bespoke responsive websites, SVG data visualizations, and lightweight editorial experiences.',
          'Introduced automated linting, preview deployments, and accessibility checklists across client projects.',
        ],
        highlights: [
          'Shipped 15+ production web launches with 95+ Lighthouse performance and accessibility scores',
          'Standardized modern Vite/ESLint build workflows across the studio',
        ],
        links: [],
      },
    ],
  },
  {
    id: 'work-projects',
    name: 'Work projects',
    icon: 'FolderKanban',
    description: 'Production systems and product launches shipped with teams.',
    files: [
      {
        id: 'work-workspace-shell',
        title: 'Creator Workspace Shell',
        date: '2024',
        role: 'Lead Architect · Northstar Studio',
        tags: ['React', 'Window Management', 'Keyboard UX'],
        summary:
          'Multi-panel browser workspace with draggable panes, persistent layouts, and zero-jank panel resizing.',
        body: [
          'Creators needed to reference assets, edit documents, and preview live outputs side by side without losing screen focus.',
          'I designed a predictable reducer-driven layout engine backed by ResizeObserver clamping and GPU-composited transitions, cutting layout thrashing to zero.',
        ],
        highlights: [
          'Adopted by 140K+ monthly creators with a 94% satisfaction score on layout ergonomics',
          'Full keyboard navigation and saved workspace presets synced seamlessly',
          'Maintained 60fps drag/resize interactions even on mid-tier laptops',
        ],
        links: [
          { label: 'Case Study Overview', url: 'https://example.dev/cases/workspace-shell' },
        ],
      },
      {
        id: 'work-motion-system',
        title: 'Northstar UI & Motion System',
        date: '2023 — 2024',
        role: 'Systems Owner · Northstar Studio',
        tags: ['Design System', 'Framer Motion', 'WCAG AA'],
        summary:
          'Unified 40+ accessible React primitives and restrained physics tokens shared across four product squads.',
        body: [
          'To eliminate inconsistent modal behaviors, focus traps, and mismatched animation curves, I partnered with design systems leads to publish a cohesive React UI kit.',
          'Every component shipped with keyboard interaction tests, reduced-motion fallbacks, and live interactive documentation.',
        ],
        highlights: [
          '42% reduction in visual and focus-management bug tickets within two quarters',
          'Zero-dependency CSS token architecture compatible with Tailwind v4',
        ],
        links: [],
      },
      {
        id: 'work-canvas-engine',
        title: 'Kestrel Collaborative Canvas',
        date: '2022',
        role: 'Core Engineer · Kestrel Labs',
        tags: ['Canvas', 'State Sync', 'TypeScript'],
        summary:
          'Spatial planning board supporting live multi-cursor editing, instant pan/zoom, and offline scratchpads.',
        body: [
          'Built the interactive card manipulation layer, viewport culling, and local persistence fallback so teams could keep sketching even on spotty airplane Wi-Fi.',
        ],
        highlights: [
          'Handled 500+ interactive board nodes smoothly at 60fps via spatial indexing',
          'Instant local-first draft recovery with zero lost work on browser refresh',
        ],
        links: [],
      },
    ],
  },
  {
    id: 'side-projects',
    name: 'Side projects',
    icon: 'Sparkles',
    description: 'Independent builds, creative tools, and interactive experiments.',
    files: [
      {
        id: 'side-portfolio-os',
        title: 'Portfolio OS',
        date: '2025 — 2026',
        role: 'Creator · Independent Build',
        tags: ['React Three Fiber', 'Framer Motion', 'Tailwind CSS', 'Vite'],
        summary:
          'A sunlit 3D studio desk that dollies smoothly into a calm light-mode macOS portfolio shell — 100% static with localStorage persistence.',
        body: [
          'Built as an antidote to cookie-cutter scrolling portfolio templates. Visitors begin at a warm-dark London study desk with interactive 3D props (Laptop, Resume, and an open sash Window overlooking a 3D London skyline) and zoom straight into a working desktop environment.',
          'All portfolio data lives cleanly in /src/data/, while Notes, Wallpapers, and Dock preferences persist locally with zero backend infrastructure.',
        ],
        highlights: [
          'Procedural sunlit React Three Fiber scene with zero external HDR dependencies',
          'Custom macOS window manager with title-bar dragging, z-index focus, and magnifying Dock',
          'Printable Resume modal with dedicated print stylesheet and Reading View toggle',
        ],
        links: [
          { label: 'View Repository', url: 'https://github.com/alexrivera-dev/portfolio-os' },
          { label: 'Live Demo', url: 'https://alexrivera.dev' },
        ],
      },
      {
        id: 'side-prism-keyframe',
        title: 'Prism Keyframe Studio',
        date: '2024',
        role: 'Creator · Open Source Tool',
        tags: ['TypeScript', 'Motion Physics', 'Canvas API'],
        summary:
          'Visual spring-curve laboratory for inspecting damping ratios and exporting clean Framer Motion & CSS presets.',
        body: [
          'Built to bridge the gap between designers and engineers tuning micro-interaction curves. Drag stiffness, damping, and mass sliders to watch real-time displacement graphs and copy ready-to-paste snippets.',
        ],
        highlights: [
          'Zero-backend static web tool used by 8,000+ frontend developers',
          'Exports Framer Motion springs, CSS linear() approximations, and Three.js damp constants',
        ],
        links: [
          { label: 'Launch Prism Studio', url: 'https://prism-keyframes.example.dev' },
          { label: 'GitHub Repo', url: 'https://github.com/alexrivera-dev/prism-keyframes' },
        ],
      },
      {
        id: 'side-fieldnotes',
        title: 'Fieldnotes Static Engine',
        date: '2023',
        role: 'Creator · Personal Knowledge Tool',
        tags: ['React', 'Markdown', 'LocalStorage'],
        summary:
          'Minimalist browser-native notebook with instant fuzzy search, backlinks, and crisp book-grade print typography.',
        body: [
          'Designed for distraction-free architectural notes and reading summaries without subscriptions, accounts, or sync lock-in.',
        ],
        highlights: [
          'Sub-millisecond client search across 1,000+ markdown notes',
          'Clean JSON export/import and distraction-free print stylesheets',
        ],
        links: [
          { label: 'Explore Fieldnotes', url: 'https://fieldnotes.example.dev' },
        ],
      },
    ],
  },
]

export function getFolderById(folderId) {
  return (
    filesystemFolders.find((folder) => folder.id === folderId) ||
    filesystemFolders[0]
  )
}
