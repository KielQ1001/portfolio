export const clueCardsData = [
  {
    id: 'clue-01',
    number: '01',
    category: 'Origin',
    title: 'Why an Interactive Desk?',
    tagline: 'A portfolio should feel like stepping into someone’s studio.',
    accent: {
      badge: 'bg-amber-400/15 text-amber-200 border-amber-300/30',
      glow: 'from-amber-400/25 via-orange-400/10 to-transparent',
      ring: 'ring-amber-300/30',
      dot: 'bg-amber-300',
    },
    icon: 'Compass',
    frontPrompt:
      'Every object on this desk reveals a different layer of how I think, build, and organize my work.',
    backTitle: 'Spatial Storytelling Over Scrolling',
    backBody:
      'Instead of another vertical wall of cards, this space mirrors how real engineering work happens: a laptop for live builds, printed paper for quick scanning, index cards for sharp ideas, and a window to pause and think.',
    highlights: [
      'Click the Laptop to enter the OS shell (arriving in Phase 2)',
      'Open the Resume anytime for Reading View or clean PDF printing',
      'Press Esc from any view to step smoothly back to the desk',
    ],
  },
  {
    id: 'clue-02',
    number: '02',
    category: 'Craft',
    title: 'Design-Engineered Details',
    tagline: 'Speed, clarity, and tactile motion belong together.',
    accent: {
      badge: 'bg-sky-400/15 text-sky-200 border-sky-300/30',
      glow: 'from-sky-400/25 via-cyan-400/10 to-transparent',
      ring: 'ring-sky-300/30',
      dot: 'bg-sky-300',
    },
    icon: 'Sparkles',
    frontPrompt:
      'Motion should explain spatial relationships — never slow the user down.',
    backTitle: 'Physics With Restraint',
    backBody:
      'I build interfaces with responsive spring curves, predictable keyboard shortcuts, and accessible contrast first. If an animation makes a layout harder to read or interrupts input, it gets cut.',
    highlights: [
      'Keyboard-first navigation & focus-visible states everywhere',
      'Zero-backend static architecture for instant load speeds',
      'Clean separation between /src/data/ content and UI scenes',
    ],
  },
  {
    id: 'clue-03',
    number: '03',
    category: 'Toolkit',
    title: 'Favorite Stack & Systems',
    tagline: 'Modern, lean tools chosen for longevity and velocity.',
    accent: {
      badge: 'bg-emerald-400/15 text-emerald-200 border-emerald-300/30',
      glow: 'from-emerald-400/25 via-teal-400/10 to-transparent',
      ring: 'ring-emerald-300/30',
      dot: 'bg-emerald-300',
    },
    icon: 'Layers',
    frontPrompt:
      'What powers this desk — and most of the products I ship day to day.',
    backTitle: 'Composable Frontend Foundations',
    backBody:
      'React functional architecture paired with Vite, Tailwind CSS, and Framer Motion gives me tight feedback loops without bloated abstractions. Everything persists locally with zero unnecessary infrastructure.',
    highlights: [
      'React 19 + Hooks + clean state boundaries',
      'Tailwind CSS v4 design tokens & print stylesheets',
      'Framer Motion layout, spring, and 3D card physics',
    ],
  },
  {
    id: 'clue-04',
    number: '04',
    category: 'Spotlight',
    title: 'What Lives Inside the Laptop?',
    tagline: 'Phase 2 turns the screen into a full desktop workspace.',
    accent: {
      badge: 'bg-violet-400/15 text-violet-200 border-violet-300/30',
      glow: 'from-violet-400/25 via-fuchsia-400/10 to-transparent',
      ring: 'ring-violet-300/30',
      dot: 'bg-violet-300',
    },
    icon: 'Monitor',
    frontPrompt:
      'Peek behind the bezel to see what is booting up next on the roadmap.',
    backTitle: 'A Browser-Native Portfolio OS',
    backBody:
      'Zooming into the laptop will reveal a draggable, multi-window desktop environment with a MenuBar, magnifying Dock, Finder file explorer, persistent Notes, Terminal, Settings, and a curated project Browser.',
    highlights: [
      'Window manager with focus stacking, drag & minimize',
      'LocalStorage persistence for Notes, wallpaper & Dock settings',
      'Self-contained apps in /src/apps/ fed by /src/data/',
    ],
  },
  {
    id: 'clue-05',
    number: '05',
    category: 'Field Note',
    title: 'Beyond the Keyboard',
    tagline: 'Check the window when you need a fresh perspective.',
    accent: {
      badge: 'bg-rose-400/15 text-rose-200 border-rose-300/30',
      glow: 'from-rose-400/25 via-amber-400/10 to-transparent',
      ring: 'ring-rose-300/30',
      dot: 'bg-rose-300',
    },
    icon: 'Sun',
    frontPrompt:
      'One last clue: the desk lighting isn’t fixed — try looking out the window.',
    backTitle: 'Quiet Craft & Curiosity',
    backBody:
      'When I’m not shipping UI systems, I’m usually sketching architecture diagrams, brewing pour-over coffee, photographing late-afternoon city light, or tinkering with tiny interactive web toys.',
    highlights: [
      'Visit the Window hotspot to shift between Morning, Golden Hour & Night',
      'Drag or swipe these cards — or use Left / Right arrow keys',
      'Always happy to talk shop, systems design, or new roles',
    ],
  },
]
