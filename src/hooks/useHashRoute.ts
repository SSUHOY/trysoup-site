import { useEffect, useState } from 'react'

export type Route = { name: 'home' } | { name: 'project'; id: string }

/** Href for the home route. */
export const homeHref = '#/'

/** Href for a project route (id is encoded so it is safe inside the hash). */
export function projectHref(id: string): string {
  return `#/projects/${encodeURIComponent(id)}`
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Parse a `window.location.hash` value into a route.
 * `#/` (or empty/unknown) -> home, `#/projects/<id>` -> project.
 */
export function parseHash(hash: string): Route {
  const withoutHash = hash.startsWith('#') ? hash.slice(1) : hash
  const withoutLeadingSlash = withoutHash.startsWith('/') ? withoutHash.slice(1) : withoutHash
  const segments = withoutLeadingSlash.split('/').filter((segment) => segment !== '')

  if (segments[0] === 'projects' && segments[1]) {
    return { name: 'project', id: safeDecode(segments[1]) }
  }
  return { name: 'home' }
}

/** Subscribe to hash changes and expose the current route. */
export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return route
}
