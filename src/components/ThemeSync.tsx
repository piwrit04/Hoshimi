import { useEffect } from 'react'
import { useThemeStore } from '@/store/useThemeStore'

function applyTheme(theme: 'dark' | 'light') {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  if (theme === 'dark') root.classList.add('dark')
  else root.classList.remove('dark')
}

function applyFont(font: 'maple' | 'system') {
  document.documentElement.dataset.font = font
}

export function ThemeSync() {
  const mode = useThemeStore((s) => s.mode)
  const font = useThemeStore((s) => s.font) ?? 'maple'

  useEffect(() => {
    const mql = window.matchMedia?.('(prefers-color-scheme: dark)')
    const resolve = (): 'dark' | 'light' => {
      if (mode === 'system') return mql?.matches ? 'dark' : 'light'
      return mode
    }

    const setResolved = () => applyTheme(resolve())
    setResolved()

    if (!mql) return
    if (mode !== 'system') return

    const handler = () => setResolved()
    mql.addEventListener?.('change', handler)
    return () => mql.removeEventListener?.('change', handler)
  }, [mode])

  useEffect(() => {
    applyFont(font === 'system' ? 'system' : 'maple')
  }, [font])

  return null
}

