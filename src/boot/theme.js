import { Dark, LocalStorage } from 'quasar'

const THEME_KEY = 'fanegastos-theme'

export default () => {
  const saved = LocalStorage.getItem(THEME_KEY)
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
  Dark.set(saved === 'dark' || (saved == null && !!prefersDark))
}

export function setThemeMode (mode) {
  const dark = mode === 'dark'
  Dark.set(dark)
  LocalStorage.set(THEME_KEY, dark ? 'dark' : 'light')
}

export function toggleThemeMode () {
  const next = Dark.isActive ? 'light' : 'dark'
  setThemeMode(next)
  return next
}
