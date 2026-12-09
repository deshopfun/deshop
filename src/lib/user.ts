import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createSSRJSONStorage } from './ssr-storage'

interface UserPersistState {
  auth: string
  uuid: string
  isLogin: boolean
  userTheme: 'auto' | 'light' | 'dark'
  userLanguage: string
  /** Preferred fiat for price display (also synced to account settings when logged in). */
  displayCurrency: string
  showProgress: boolean
  sidebarCollapsed: boolean
}

interface UserPersistAction {
  setAuth: (auth: string) => void
  getAuth: () => string
  setUuid: (uuid: string) => void
  getUuid: () => string
  setIsLogin: (isLogin: boolean) => void
  getIsLogin: () => boolean
  setUserTheme: (theme: 'auto' | 'light' | 'dark') => void
  getUserTheme: () => string
  setUserLanguage: (userLanguage: string) => void
  getUserLanguage: () => string
  setDisplayCurrency: (displayCurrency: string) => void
  getDisplayCurrency: () => string
  setShowProgress: (showProgress: boolean) => void
  getShowProgress: () => boolean
  setSidebarCollapsed: (sidebarCollapsed: boolean) => void
  getSidebarCollapsed: () => boolean

  resetUser: () => void
}

const initialUserState: UserPersistState = {
  auth: '',
  uuid: '',
  isLogin: false,
  userTheme: 'auto',
  userLanguage: 'en',
  displayCurrency: 'USD',
  showProgress: false,
  sidebarCollapsed: false,
}

export const useUserPresistStore = create(
  persist<UserPersistState & UserPersistAction>(
    (set, get) => ({
      ...initialUserState,

      setAuth: (value) => set(() => ({ auth: value })),
      getAuth: () => get().auth,
      setUuid: (value) => set(() => ({ uuid: value })),
      getUuid: () => get().uuid,
      setIsLogin: (value) => set(() => ({ isLogin: value })),
      getIsLogin: () => get().isLogin,
      setUserTheme: (value) => set(() => ({ userTheme: value })),
      getUserTheme: () => get().userTheme,
      setUserLanguage: (value) => set(() => ({ userLanguage: value })),
      getUserLanguage: () => get().userLanguage,
      setDisplayCurrency: (value) =>
        set(() => ({ displayCurrency: String(value || 'USD').toUpperCase() || 'USD' })),
      getDisplayCurrency: () => get().displayCurrency || 'USD',
      setShowProgress: (value) => set(() => ({ showProgress: value })),
      getShowProgress: () => get().showProgress,
      setSidebarCollapsed: (value) => set(() => ({ sidebarCollapsed: value })),
      getSidebarCollapsed: () => get().sidebarCollapsed,

      resetUser: () => {
        set(initialUserState)
      },
    }),
    {
      name: 'deshop.user.market',
      storage: createSSRJSONStorage<UserPersistState & UserPersistAction>(),
      // Keep first client render aligned with SSR; rehydrate in PersistHydration.
      skipHydration: true,
    }
  )
)
