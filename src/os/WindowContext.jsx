import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react'
import { DEFAULT_WALLPAPER_ID, getWallpaperById } from '../data/wallpapers'
import { APP_REGISTRY } from './appRegistry'

const STORAGE_KEYS = {
  dockMagnification: 'portfolio-os:dock-magnification',
  wallpaper: 'portfolio-os:wallpaper',
}

function readStoredBoolean(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) === true
  } catch {
    return fallback
  }
}

function readStoredString(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function getHighestVisibleWindowId(windows) {
  const visible = windows.filter((w) => !w.isMinimized)
  if (visible.length === 0) return null
  visible.sort((a, b) => b.zIndex - a.zIndex)
  return visible[0].id
}

function clampPosition(x, y, width, bounds) {
  const maxWidth = bounds?.width || 1100
  const maxHeight = bounds?.height || 660
  const minVisibleX = 120
  const titleBarHeight = 40

  const clampedX = Math.max(
    -(width - minVisibleX),
    Math.min(x, maxWidth - minVisibleX),
  )
  const clampedY = Math.max(0, Math.min(y, Math.max(0, maxHeight - titleBarHeight)))
  return { x: clampedX, y: clampedY }
}

function createInitialState() {
  const storedWallpaper = readStoredString(
    STORAGE_KEYS.wallpaper,
    DEFAULT_WALLPAPER_ID,
  )
  return {
    windows: [],
    activeWindowId: null,
    nextZIndex: 10,
    cascadeCount: 0,
    launchCounter: 1,
    dockMagnification: readStoredBoolean(STORAGE_KEYS.dockMagnification, true),
    wallpaperId: getWallpaperById(storedWallpaper).id,
  }
}

function windowReducer(state, action) {
  switch (action.type) {
    case 'OPEN_APP': {
      const { appId, bounds, launchParams } = action.payload
      const spec = APP_REGISTRY[appId]
      if (!spec) return state

      const existing = state.windows.find((w) => w.appId === appId)
      if (existing) {
        const nextZ = state.nextZIndex + 1
        const nextLaunchCounter = launchParams
          ? state.launchCounter + 1
          : state.launchCounter
        return {
          ...state,
          nextZIndex: nextZ,
          launchCounter: nextLaunchCounter,
          activeWindowId: existing.id,
          windows: state.windows.map((w) =>
            w.id === existing.id
              ? {
                  ...w,
                  isMinimized: false,
                  zIndex: nextZ,
                  lastAction: 'restore',
                  ...(launchParams
                    ? { launchParams, launchNonce: nextLaunchCounter }
                    : {}),
                }
              : w,
          ),
        }
      }

      const stageW = bounds?.width || 1100
      const stageH = bounds?.height || 660
      const width = Math.min(spec.defaultSize.width, Math.max(320, stageW - 48))
      const height = Math.min(spec.defaultSize.height, Math.max(240, stageH - 104))

      const step = (state.cascadeCount % 6) * 26
      const rawX = Math.min(spec.defaultPosition.x + step, Math.max(16, stageW - width - 24))
      const rawY = Math.min(spec.defaultPosition.y + step, Math.max(12, stageH - height - 88))
      const { x, y } = clampPosition(rawX, rawY, width, bounds)

      const nextZ = state.nextZIndex + 1
      const nextLaunchCounter = state.launchCounter + 1
      const newWindow = {
        id: spec.appId,
        appId: spec.appId,
        appName: spec.appName,
        title: spec.title,
        x,
        y,
        width,
        height,
        zIndex: nextZ,
        isMinimized: false,
        isMaximized: false,
        prevBounds: null,
        lastAction: 'open',
        launchParams: launchParams || null,
        launchNonce: nextLaunchCounter,
      }

      return {
        ...state,
        nextZIndex: nextZ,
        cascadeCount: state.cascadeCount + 1,
        launchCounter: nextLaunchCounter,
        activeWindowId: newWindow.id,
        windows: [...state.windows, newWindow],
      }
    }

    case 'CLOSE_WINDOW': {
      const { id } = action.payload
      const remaining = state.windows.filter((w) => w.id !== id)
      return {
        ...state,
        windows: remaining,
        activeWindowId:
          state.activeWindowId === id
            ? getHighestVisibleWindowId(remaining)
            : state.activeWindowId,
      }
    }

    case 'FOCUS_WINDOW': {
      const { id } = action.payload
      const target = state.windows.find((w) => w.id === id)
      if (!target) return state
      if (state.activeWindowId === id && !target.isMinimized) return state

      const nextZ = state.nextZIndex + 1
      return {
        ...state,
        nextZIndex: nextZ,
        activeWindowId: id,
        windows: state.windows.map((w) =>
          w.id === id
            ? { ...w, isMinimized: false, zIndex: nextZ, lastAction: 'focus' }
            : w,
        ),
      }
    }

    case 'MINIMIZE_WINDOW': {
      const { id } = action.payload
      const updated = state.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: true, lastAction: 'minimize' } : w,
      )
      return {
        ...state,
        windows: updated,
        activeWindowId:
          state.activeWindowId === id
            ? getHighestVisibleWindowId(updated)
            : state.activeWindowId,
      }
    }

    case 'TOGGLE_MAXIMIZE_WINDOW': {
      const { id } = action.payload
      const nextZ = state.nextZIndex + 1
      return {
        ...state,
        nextZIndex: nextZ,
        activeWindowId: id,
        windows: state.windows.map((w) => {
          if (w.id !== id) return w
          if (w.isMaximized) {
            const restored = w.prevBounds || {
              x: w.x,
              y: w.y,
              width: w.width,
              height: w.height,
            }
            return {
              ...w,
              ...restored,
              isMaximized: false,
              prevBounds: null,
              zIndex: nextZ,
            }
          }
          return {
            ...w,
            prevBounds: { x: w.x, y: w.y, width: w.width, height: w.height },
            isMaximized: true,
            isMinimized: false,
            zIndex: nextZ,
          }
        }),
      }
    }

    case 'MOVE_WINDOW': {
      const { id, x, y, bounds } = action.payload
      return {
        ...state,
        windows: state.windows.map((w) => {
          if (w.id !== id || w.isMaximized) return w
          const clamped = clampPosition(x, y, w.width, bounds)
          return { ...w, x: clamped.x, y: clamped.y }
        }),
      }
    }

    case 'BLUR_ALL': {
      if (state.activeWindowId === null) return state
      return { ...state, activeWindowId: null }
    }

    case 'SET_DOCK_MAGNIFICATION': {
      return { ...state, dockMagnification: Boolean(action.payload) }
    }

    case 'SET_WALLPAPER': {
      return { ...state, wallpaperId: action.payload }
    }

    default:
      return state
  }
}

const WindowContext = createContext(null)

export function WindowProvider({ children }) {
  const [state, dispatch] = useReducer(windowReducer, undefined, createInitialState)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.dockMagnification,
        JSON.stringify(state.dockMagnification),
      )
    } catch {
      // Ignore storage write errors in restricted browsing modes
    }
  }, [state.dockMagnification])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wallpaper, state.wallpaperId)
    } catch {
      // Ignore storage write errors in restricted browsing modes
    }
  }, [state.wallpaperId])

  const openApp = useCallback((appId, bounds, launchParams) => {
    dispatch({ type: 'OPEN_APP', payload: { appId, bounds, launchParams } })
  }, [])

  const closeWindow = useCallback((id) => {
    dispatch({ type: 'CLOSE_WINDOW', payload: { id } })
  }, [])

  const focusWindow = useCallback((id) => {
    dispatch({ type: 'FOCUS_WINDOW', payload: { id } })
  }, [])

  const minimizeWindow = useCallback((id) => {
    dispatch({ type: 'MINIMIZE_WINDOW', payload: { id } })
  }, [])

  const toggleMaximizeWindow = useCallback((id) => {
    dispatch({ type: 'TOGGLE_MAXIMIZE_WINDOW', payload: { id } })
  }, [])

  const moveWindow = useCallback((id, x, y, bounds) => {
    dispatch({ type: 'MOVE_WINDOW', payload: { id, x, y, bounds } })
  }, [])

  const blurAll = useCallback(() => {
    dispatch({ type: 'BLUR_ALL' })
  }, [])

  const setDockMagnification = useCallback((enabled) => {
    dispatch({ type: 'SET_DOCK_MAGNIFICATION', payload: enabled })
  }, [])

  const setWallpaper = useCallback((wallpaperId) => {
    dispatch({ type: 'SET_WALLPAPER', payload: wallpaperId })
  }, [])

  const activeWindow = useMemo(
    () =>
      state.windows.find(
        (w) => w.id === state.activeWindowId && !w.isMinimized,
      ) || null,
    [state.windows, state.activeWindowId],
  )

  const value = useMemo(
    () => ({
      windows: state.windows,
      activeWindowId: state.activeWindowId,
      activeWindow,
      dockMagnification: state.dockMagnification,
      wallpaperId: state.wallpaperId,
      openApp,
      closeWindow,
      focusWindow,
      minimizeWindow,
      toggleMaximizeWindow,
      moveWindow,
      blurAll,
      setDockMagnification,
      setWallpaper,
    }),
    [
      state.windows,
      state.activeWindowId,
      activeWindow,
      state.dockMagnification,
      state.wallpaperId,
      openApp,
      closeWindow,
      focusWindow,
      minimizeWindow,
      toggleMaximizeWindow,
      moveWindow,
      blurAll,
      setDockMagnification,
      setWallpaper,
    ],
  )

  return (
    <WindowContext.Provider value={value}>{children}</WindowContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWindowManager() {
  const ctx = useContext(WindowContext)
  if (!ctx) {
    throw new Error('useWindowManager must be used within a WindowProvider')
  }
  return ctx
}
