export const wallpapers = [
  {
    id: 'warm-sand',
    name: 'Warm Sand & Terracotta',
    description: 'Sunlit cream, warm sand, muted terracotta, and taupe planes.',
    backgroundStyle:
      'linear-gradient(150deg, #f7f1e8 0%, #ede0d0 36%, #dfcab5 68%, #ccb29b 100%)',
    palette: {
      cream: '#f8f3ec',
      sand: '#e8d9c7',
      terracotta: '#c98e72',
      taupe: '#a69382',
      shadow: '#8c7766',
      sunlight: '#fffaf2',
    },
  },
  {
    id: 'morning-mist',
    name: 'Morning Mist',
    description: 'Pale alabaster, airy cool mist, and quiet coastal horizon tones.',
    backgroundStyle:
      'linear-gradient(150deg, #f4f6f8 0%, #e5ebf0 40%, #d2dce5 74%, #bccad6 100%)',
    palette: {
      cream: '#f8fafc',
      sand: '#e2e9ef',
      terracotta: '#9ab1c4',
      taupe: '#7e93a6',
      shadow: '#64798c',
      sunlight: '#ffffff',
    },
  },
  {
    id: 'soft-sage',
    name: 'Soft Sage Studio',
    description: 'Warm linen softened with dusty eucalyptus and mineral stone.',
    backgroundStyle:
      'linear-gradient(150deg, #f4f5f0 0%, #e4e8de 38%, #cfd7c8 72%, #b7c2af 100%)',
    palette: {
      cream: '#f7f8f4',
      sand: '#e3e7dc',
      terracotta: '#99ab92',
      taupe: '#7f8f79',
      shadow: '#667561',
      sunlight: '#fbfcf9',
    },
  },
  {
    id: 'twilight-slate',
    name: 'Twilight Slate',
    description: 'Calm dusk slate, muted blue-gray, and soft lavender stone.',
    backgroundStyle:
      'linear-gradient(150deg, #e5e8ef 0%, #cfd5e2 38%, #b4bdd0 72%, #98a3b8 100%)',
    palette: {
      cream: '#eef0f6',
      sand: '#d4dae6',
      terracotta: '#8996b0',
      taupe: '#6f7c96',
      shadow: '#56627a',
      sunlight: '#f7f8fc',
    },
  },
]

export const DEFAULT_WALLPAPER_ID = 'warm-sand'

export function getWallpaperById(id) {
  return wallpapers.find((w) => w.id === id) || wallpapers[0]
}
