import { useCallback, useEffect, useMemo, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

function getSystemTheme(): Theme {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

function getStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    if (value === 'light' || value === 'dark') {
      return value
    }
  } catch {
    // Storage can be unavailable (private mode) — fall back to system theme.
  }
  return null
}

export interface ThemeController {
  theme: Theme
  toggleTheme: () => void
}

/**
 * Theme controller: defaults to `prefers-color-scheme`, remembers an explicit
 * choice in localStorage, and keeps `<html data-theme>` in sync.
 */
export function useTheme(): ThemeController {
  const [preference, setPreference] = useState<Theme | null>(() => getStoredTheme())
  const [systemTheme, setSystemTheme] = useState<Theme>(() => getSystemTheme())

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const theme = useMemo<Theme>(() => preference ?? systemTheme, [preference, systemTheme])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const toggleTheme = useCallback(() => {
    setPreference((current) => {
      const next: Theme = (current ?? getSystemTheme()) === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Ignore storage failures; the toggle still works for this session.
      }
      return next
    })
  }, [])

  return { theme, toggleTheme }
}
