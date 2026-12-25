export const bookmarks = [
  {
    id: 'github',
    domain: 'github.com/alexrivera-dev',
    url: 'https://github.com/alexrivera-dev',
    title: 'GitHub — Alex Rivera',
    subtitle: 'Open-source UI systems, motion tools, and creative frontend experiments.',
    category: 'Code',
    accentBg: 'bg-stone-900',
    accentSoft: 'bg-stone-100 text-stone-700 border-stone-200',
    dotColor: '#292524',
    previewLayout: 'profile',
    stats: [
      { label: 'Public Repos', value: '38' },
      { label: 'Primary Stack', value: 'React · TS' },
      { label: 'Focus', value: 'UI Systems' },
    ],
    featuredItems: [
      {
        name: 'portfolio-os',
        detail: 'Sunlit 3D studio desk & light-mode macOS portfolio shell',
        meta: 'JavaScript · R3F',
      },
      {
        name: 'prism-keyframes',
        detail: 'Interactive spring & damp curve exporter for Framer Motion',
        meta: 'TypeScript · Canvas',
      },
      {
        name: 'fieldnotes-engine',
        detail: 'Local-first markdown scratchpad with clean print layouts',
        meta: 'React · Vite',
      },
    ],
  },
  {
    id: 'linkedin',
    domain: 'linkedin.com/in/alexrivera-dev',
    url: 'https://linkedin.com/in/alexrivera-dev',
    title: 'LinkedIn — Alex Rivera',
    subtitle: 'Senior Frontend Engineer · Northstar Studio · San Francisco, CA',
    category: 'Network',
    accentBg: 'bg-[#2c5d7c]',
    accentSoft: 'bg-sky-50 text-sky-800 border-sky-200/80',
    dotColor: '#2c5d7c',
    previewLayout: 'career',
    stats: [
      { label: 'Experience', value: '5+ Years' },
      { label: 'Current', value: 'Northstar Studio' },
      { label: 'Location', value: 'San Francisco' },
    ],
    featuredItems: [
      {
        name: 'Senior Frontend Engineer',
        detail: 'Northstar Studio · Workspace architecture & UI systems',
        meta: '2023 — Present',
      },
      {
        name: 'Software Engineer',
        detail: 'Kestrel Labs · Real-time collaborative canvas & local-first UX',
        meta: '2021 — 2023',
      },
      {
        name: 'B.S. Computer Science',
        detail: 'University of Washington · Focus in HCI & Software Systems',
        meta: '2015 — 2019',
      },
    ],
  },
  {
    id: 'email',
    domain: 'alex.rivera@example.dev',
    url: 'mailto:alex.rivera@example.dev',
    title: 'Direct Email',
    subtitle: 'Say hello about Senior/Staff Frontend roles, product ideas, or design systems.',
    category: 'Contact',
    accentBg: 'bg-[#9a5b3f]',
    accentSoft: 'bg-amber-50 text-amber-900 border-amber-200/80',
    dotColor: '#9a5b3f',
    previewLayout: 'contact',
    emailAddress: 'alex.rivera@example.dev',
    stats: [
      { label: 'Response Time', value: '< 24 hrs' },
      { label: 'Timezone', value: 'PST (UTC-8)' },
      { label: 'Status', value: 'Open to chat' },
    ],
    featuredItems: [
      {
        name: 'Full-Time Roles',
        detail: 'Senior / Staff Frontend & Design Engineering teams',
        meta: 'Hybrid or Remote',
      },
      {
        name: 'Technical Chats',
        detail: 'Happy to walk through Portfolio OS architecture or UI systems',
        meta: 'Coffee / Zoom',
      },
    ],
  },
  {
    id: 'project-portfolio-os',
    domain: 'alexrivera.dev',
    url: 'https://alexrivera.dev',
    title: 'Portfolio OS',
    subtitle: 'Spatial 3D desk + browser-native macOS portfolio experience.',
    category: 'Featured Project',
    accentBg: 'bg-[#b37458]',
    accentSoft: 'bg-orange-50 text-orange-900 border-orange-200/80',
    dotColor: '#b37458',
    previewLayout: 'project',
    stats: [
      { label: 'Architecture', value: '100% Static' },
      { label: '3D Engine', value: 'Three.js / R3F' },
      { label: 'Persistence', value: 'localStorage' },
    ],
    featuredItems: [
      {
        name: 'Sunlit Minimalist 3D Studio',
        detail: 'Procedural oak tabletop, Lightformer reflections, damped camera rig',
        meta: 'Phase 3A',
      },
      {
        name: 'Calm Light-Mode OS Shell',
        detail: 'Draggable clamped windows, magnifying Dock, Finder, Notes & Settings',
        meta: 'Phase 2 & 3B',
      },
    ],
  },
  {
    id: 'project-prism',
    domain: 'prism-keyframes.example.dev',
    url: 'https://prism-keyframes.example.dev',
    title: 'Prism Keyframe Studio',
    subtitle: 'Interactive spring-curve laboratory exporting Framer Motion & CSS configs.',
    category: 'Featured Project',
    accentBg: 'bg-[#5c7864]',
    accentSoft: 'bg-emerald-50 text-emerald-900 border-emerald-200/80',
    dotColor: '#5c7864',
    previewLayout: 'project',
    stats: [
      { label: 'Users', value: '8K+ Devs' },
      { label: 'Outputs', value: 'FM / CSS / 3D' },
      { label: 'Backend', value: 'Zero' },
    ],
    featuredItems: [
      {
        name: 'Live Curve Visualizer',
        detail: 'Real-time spring displacement plotting with velocity & overshoot readout',
        meta: '60fps Canvas',
      },
      {
        name: 'One-Click Snippets',
        detail: 'Copy production-ready Framer Motion transitions and Three.js damp values',
        meta: 'Developer Tool',
      },
    ],
  },
  {
    id: 'project-fieldnotes',
    domain: 'fieldnotes.example.dev',
    url: 'https://fieldnotes.example.dev',
    title: 'Fieldnotes Static Engine',
    subtitle: 'Local-first markdown notebook with fuzzy search and editorial print views.',
    category: 'Featured Project',
    accentBg: 'bg-[#64748b]',
    accentSoft: 'bg-slate-100 text-slate-800 border-slate-200',
    dotColor: '#64748b',
    previewLayout: 'project',
    stats: [
      { label: 'Search', value: '< 1ms Fuzzy' },
      { label: 'Storage', value: 'Browser Local' },
      { label: 'Export', value: 'JSON & PDF' },
    ],
    featuredItems: [
      {
        name: 'Zero Lock-In',
        detail: 'Instant browser persistence with portable plain-text markdown export',
        meta: 'Local-First',
      },
      {
        name: 'Print Typography',
        detail: 'Dedicated @media print styles for clean physical handouts',
        meta: 'CSS Print',
      },
    ],
  },
]

export function getBookmarkById(id) {
  return bookmarks.find((item) => item.id === id) || null
}
