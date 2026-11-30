import { useEffect } from 'react'
import { useUserPresistStore } from '@/lib'
import { applyDocumentTheme, type UserTheme } from '@/utils/theme'
import { useShallow } from 'zustand/react/shallow'

/** Keeps <html class="dark"> in sync with persisted userTheme + system preference. */
const ThemeSync = () => {
  const { userTheme } = useUserPresistStore(
    useShallow((state) => ({
      userTheme: state.userTheme as UserTheme,
    }))
  )

  useEffect(() => {
    applyDocumentTheme(userTheme)

    if (userTheme !== 'auto') return

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyDocumentTheme('auto')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [userTheme])

  useEffect(() => {
    const persistApi = useUserPresistStore.persist
    if (!persistApi) return
    return persistApi.onFinishHydration(() => {
      applyDocumentTheme(useUserPresistStore.getState().userTheme as UserTheme)
    })
  }, [])

  return null
}

export default ThemeSync
