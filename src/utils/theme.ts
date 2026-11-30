export type UserTheme = 'auto' | 'light' | 'dark'

export const USER_THEME_STORAGE_KEY = 'deshop.user.market'

export function resolveIsDark(theme: UserTheme, prefersDark?: boolean): boolean {
  if (theme === 'dark') return true
  if (theme === 'light') return false
  if (typeof prefersDark === 'boolean') return prefersDark
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function applyDocumentTheme(theme: UserTheme) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const dark = resolveIsDark(theme)
  root.classList.toggle('dark', dark)
  root.style.colorScheme = dark ? 'dark' : 'light'

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', dark ? '#212121' : '#ffffff')
  }
}

/** Read persisted zustand theme before React hydrates (FOUC guard). */
export function readStoredUserTheme(): UserTheme {
  if (typeof window === 'undefined') return 'auto'
  try {
    const raw = localStorage.getItem(USER_THEME_STORAGE_KEY)
    if (!raw) return 'auto'
    const parsed = JSON.parse(raw) as { state?: { userTheme?: UserTheme } }
    const theme = parsed?.state?.userTheme
    return theme === 'light' || theme === 'dark' || theme === 'auto' ? theme : 'auto'
  } catch {
    return 'auto'
  }
}
