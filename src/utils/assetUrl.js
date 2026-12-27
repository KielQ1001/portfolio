/**
 * Prefix a `/public` asset path with Vite's `import.meta.env.BASE_URL`
 * so assets resolve cleanly both locally and under a GitHub Pages subpath.
 */
export function assetUrl(path) {
  const rawBase = import.meta.env.BASE_URL || '/'
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

  if (!path) return base
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) return path
  if (base !== '/' && path.startsWith(base)) return path

  return `${base}${path.replace(/^\/+/, '')}`
}
