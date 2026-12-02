import { useEffect, useState } from 'react'
import type { NormalizedSiteData } from '../data/schema.ts'
import { normalizeSiteData } from '../data/normalizer.ts'

export type SiteDataState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'ready'; data: NormalizedSiteData; error: null }
  | { status: 'error'; data: null; error: string }

export function useSiteData(url = './site.json'): SiteDataState {
  const [state, setState] = useState<SiteDataState>({
    status: 'loading',
    data: null,
    error: null,
  })

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        return response.json() as Promise<unknown>
      })
      .then((json) => {
        if (!active) {
          return
        }
        setState({ status: 'ready', data: normalizeSiteData(json), error: null })
      })
      .catch((error: unknown) => {
        if (!active) {
          return
        }
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
        setState({
          status: 'error',
          data: null,
          error: error instanceof Error ? error.message : String(error),
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [url])

  return state
}