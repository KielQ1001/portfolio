export const APP_REGISTRY = {
  finder: {
    appId: 'finder',
    appName: 'Finder',
    title: 'Finder — Portfolio',
    defaultSize: { width: 720, height: 460 },
    defaultPosition: { x: 64, y: 34 },
  },
  browser: {
    appId: 'browser',
    appName: 'Browser',
    title: 'Browser',
    defaultSize: { width: 740, height: 470 },
    defaultPosition: { x: 106, y: 46 },
  },
  notes: {
    appId: 'notes',
    appName: 'Notes',
    title: 'Notes',
    defaultSize: { width: 640, height: 430 },
    defaultPosition: { x: 148, y: 62 },
  },
  terminal: {
    appId: 'terminal',
    appName: 'Terminal',
    title: 'Terminal — portfolio-os',
    defaultSize: { width: 640, height: 420 },
    defaultPosition: { x: 186, y: 74 },
  },
  quicktime: {
    appId: 'quicktime',
    appName: 'QuickTime',
    title: 'QuickTime Player',
    defaultSize: { width: 660, height: 430 },
    defaultPosition: { x: 146, y: 58 },
  },
  settings: {
    appId: 'settings',
    appName: 'Settings',
    title: 'System Settings',
    defaultSize: { width: 640, height: 445 },
    defaultPosition: { x: 176, y: 68 },
  },
  preview: {
    appId: 'preview',
    appName: 'Preview',
    title: 'Alex_Rivera_Resume.pdf — Preview',
    defaultSize: { width: 720, height: 480 },
    defaultPosition: { x: 118, y: 32 },
  },
  about: {
    appId: 'about',
    appName: 'About',
    title: 'About This Portfolio',
    defaultSize: { width: 460, height: 330 },
    defaultPosition: { x: 260, y: 98 },
  },
  trash: {
    appId: 'trash',
    appName: 'Trash',
    title: 'Trash',
    defaultSize: { width: 580, height: 380 },
    defaultPosition: { x: 210, y: 92 },
  },
}

export const DOCK_MAIN_APPS = [
  'finder',
  'browser',
  'notes',
  'terminal',
  'quicktime',
  'settings',
]

export const DOCK_UTILITY_APPS = ['trash']
