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
    defaultSize: { width: 580, height: 370 },
    defaultPosition: { x: 226, y: 92 },
  },
  quicktime: {
    appId: 'quicktime',
    appName: 'QuickTime',
    title: 'QuickTime Player',
    defaultSize: { width: 620, height: 400 },
    defaultPosition: { x: 158, y: 66 },
  },
  settings: {
    appId: 'settings',
    appName: 'Settings',
    title: 'System Settings',
    defaultSize: { width: 640, height: 445 },
    defaultPosition: { x: 176, y: 68 },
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
    defaultSize: { width: 520, height: 350 },
    defaultPosition: { x: 240, y: 110 },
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
