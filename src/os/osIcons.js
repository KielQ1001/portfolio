import { assetUrl } from '../utils/assetUrl'

// Verified exact asset paths from /public/os-icons/ routed through assetUrl() for GitHub Pages subpath safety
export const OS_ICONS = {
  start: assetUrl('os-icons/windows-11-main.webp'),
  msi: assetUrl('os-icons/msibusiness-dark.svg'),
  explorer: assetUrl('os-icons/file-explorer.webp'),
  folder: assetUrl('os-icons/windows_folder_icon.png'),
  chrome: assetUrl('os-icons/google-chrome.svg'),
  notepad: assetUrl('os-icons/Windows_Notepad_icon.png'),
  powershell: assetUrl('os-icons/powershell.webp'),
  media: assetUrl('os-icons/Media_Player_Windows_11_logo.svg'),
  settings: assetUrl('os-icons/Windows_Settings_icon.svg'),
  recycle: assetUrl(
    'os-icons/Microsoft_Fluent_UI_%E2%80%93_ic_fluent_bin_recycle_24_regular.svg',
  ),
  pdf: assetUrl('os-icons/Pdf_icon.png'),
  githubBlack: assetUrl('os-icons/github-black.webp'),
  githubWhite: assetUrl('os-icons/github-white.webp'),
  linkedin: assetUrl('os-icons/linkedin.webp'),
  wisetickets: assetUrl('os-icons/WiseTicketsLogo.svg'),
  word: assetUrl('os-icons/microsoft-word-2018.webp'),
}
