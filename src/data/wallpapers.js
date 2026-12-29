import { assetUrl } from '../utils/assetUrl'

export const wallpapers = [
  {
    id: 'win11-core',
    name: 'Windows 11 Bloom',
    description: 'Signature deep cobalt Windows 11 Core bloom wallpaper.',
    imageUrl: assetUrl('wallpaper/windows-11-core-5120x3200-28498.webp'),
    fallbackBg: '#0b2247',
  },
  {
    id: 'win11-creator',
    name: 'Windows 11 Creator',
    description: 'Sculpted studio light folds in cool cyan and slate.',
    imageUrl: assetUrl('wallpaper/windows-11-creator-5120x2880-28497.webp'),
    fallbackBg: '#162336',
  },
  {
    id: 'win11-premium',
    name: 'Windows 11 Premium',
    description: 'Luminous midnight sapphire and violet glass ribbons.',
    imageUrl: assetUrl('wallpaper/windows-11-premium-5120x2880-28500.webp'),
    fallbackBg: '#11162b',
  },
  {
    id: 'blue-aesthetic',
    name: 'Blue Aesthetic',
    description: 'Soft layered ocean gradients with calm modern contrast.',
    imageUrl: assetUrl('wallpaper/blue-aesthetic-5120x2880-17495.webp'),
    fallbackBg: '#123052',
  },
]

export const DEFAULT_WALLPAPER_ID = 'win11-core'

export function getWallpaperById(id) {
  return wallpapers.find((w) => w.id === id) || wallpapers[0]
}
