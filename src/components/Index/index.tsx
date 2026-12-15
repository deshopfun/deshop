import { useRouter } from 'next/router'
import { routes } from './Routes'
import MetaTags from '@/components/Common/MetaTags'
import { useEffect, useMemo, useState } from 'react'
import HomeSidebar from '@/components/Sidebar'
import HomeHeader from '@/components/Home/HomeHeader'
import HomeFooter from '@/components/Home/HomeFooter'
import AuthRequiredGate from '@/components/Auth/AuthRequiredGate'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { cn } from '@/lib/utils'
import { CheckCircle2, XCircle, AlertCircle, Info, X } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { captureReferralFromQuery } from '@/utils/referral'

const snackIcons = {
  success: { icon: CheckCircle2, className: 'text-green-500' },
  error: { icon: XCircle, className: 'text-red-500' },
  warning: { icon: AlertCircle, className: 'text-yellow-500' },
  info: { icon: Info, className: 'text-blue-500' },
}

const Index = () => {
  const router = useRouter()
  // Always false on first render so SSR HTML matches the client before rehydrate.
  const [authReady, setAuthReady] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const currentRoute = useMemo(
    () => routes.find((item) => item.path === router.pathname),
    [router.pathname]
  )

  const { sidebarCollapsed, setSidebarCollapsed, isLogin } = useUserPresistStore(
    useShallow((state) => ({
      sidebarCollapsed: state.sidebarCollapsed,
      setSidebarCollapsed: state.setSidebarCollapsed,
      isLogin: state.isLogin,
    }))
  )

  const { snackSeverity, snackMessage, snackOpen, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      snackSeverity: state.snackSeverity,
      snackMessage: state.snackMessage,
      snackOpen: state.snackOpen,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const handleSidebarCollapsedChange = (collapsed: boolean) => {
    setSidebarCollapsed(collapsed)
  }

  useEffect(() => {
    const persistApi = useUserPresistStore.persist
    if (!persistApi) {
      setAuthReady(true)
      return
    }
    const unsub = persistApi.onFinishHydration(() => setAuthReady(true))
    if (persistApi.hasHydrated()) {
      setAuthReady(true)
    } else {
      void persistApi.rehydrate()
    }
    return unsub
  }, [])

  useEffect(() => {
    setSnackOpen(false)
  }, [setSnackOpen])

  useEffect(() => {
    if (!router.isReady) return
    captureReferralFromQuery(router.query.ref)
  }, [router.isReady, router.query.ref])

  useEffect(() => {
    if (!snackOpen) return
    const timer = setTimeout(() => setSnackOpen(false), 3000)
    return () => clearTimeout(timer)
  }, [snackOpen, setSnackOpen])

  const SnackIcon = snackSeverity ? snackIcons[snackSeverity]?.icon : Info
  const snackIconClass = snackSeverity ? snackIcons[snackSeverity]?.className : ''

  const needsAuth = !!currentRoute?.needLogin
  // Wait for persist hydrate before deciding; then show in-page gate (no hard bounce).
  const waitingForHydration = needsAuth && !authReady
  const showAuthGate = needsAuth && authReady && !isLogin

  if (!currentRoute || waitingForHydration) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading…
      </div>
    )
  }

  // Product / Story / Profile already emit SSR Head + JSON-LD; skip shell MetaTags.
  const skipShellMeta =
    currentRoute.path === '/products/[id]' ||
    currentRoute.path === '/story/[id]' ||
    currentRoute.path === '/profile/[id]'

  const mainContent = showAuthGate ? (
    <AuthRequiredGate redirectPath={router.asPath} />
  ) : currentRoute.Component ? (
    <currentRoute.Component />
  ) : null

  return (
    <div className="min-h-screen bg-background">
      {!skipShellMeta && (
        <MetaTags
          title={currentRoute.title}
          description={currentRoute.description}
          noIndex={!!currentRoute.noIndex}
        />
      )}

      {currentRoute.enableSidebar ? (
        <div className="flex min-h-screen">
          <HomeSidebar
            collapsed={sidebarCollapsed}
            onCollapsedChange={handleSidebarCollapsedChange}
            mobileOpen={mobileNavOpen}
            onMobileOpenChange={setMobileNavOpen}
          />

          <div
            className={cn(
              'flex min-h-screen min-w-0 flex-1 flex-col transition-all duration-200',
              // Desktop only: offset for fixed sidebar. Mobile uses full width + drawer.
              sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-60'
            )}
          >
            {currentRoute.enableHomeHeader && (
              <HomeHeader
                showMenuButton
                onMenuClick={() => setMobileNavOpen(true)}
              />
            )}
            <main className="w-full min-w-0 flex-1 px-3 py-4 sm:px-4 sm:py-5 lg:p-6">
              {mainContent}
            </main>
            {currentRoute.enableHomeFooter && <HomeFooter />}
          </div>
        </div>
      ) : (
        <div className="flex min-h-screen flex-col overflow-x-hidden">
          {currentRoute.enableHomeHeader && <HomeHeader topNav />}
          <main
            className={cn(
              'w-full min-w-0 flex-1 overflow-x-hidden',
              currentRoute.enableHomeHeader && 'px-3 py-4 sm:px-4 sm:py-5 lg:p-6'
            )}
          >
            {mainContent}
          </main>
          {currentRoute.enableHomeFooter && <HomeFooter />}
        </div>
      )}

      <div
        className={cn(
          'fixed right-3 top-4 z-[999] flex max-w-[calc(100vw-1.5rem)] items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg transition-all duration-300 sm:right-6 sm:top-6',
          snackOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
        )}
      >
        {SnackIcon && <SnackIcon className={cn('h-5 w-5 shrink-0', snackIconClass)} />}
        <p className="text-sm font-medium text-gray-700">{snackMessage}</p>
        <button
          onClick={() => setSnackOpen(false)}
          className="ml-2 text-gray-400 transition-colors hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default Index
