import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Package,
  ShoppingBag,
  ArrowLeftRight,
  Wallet,
  Bell,
  Settings,
  LineChart,
  Store,
  Plus,
  Megaphone,
} from 'lucide-react'
import SidebarHeader from './SidebarHeader'
import { MANAGE_TAB_DATAS } from '@/packages/constants'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useUserSetting } from '@/hooks/queries/useUserSetting'
import { goCreateProduct } from '@/utils/authRoute'
import { Button } from '@/components/ui/button'

const TAB_ICONS = {
  products: Package,
  orders: ShoppingBag,
  transactions: ArrowLeftRight,
  wallets: Wallet,
  notifications: Bell,
  promote: Megaphone,
  rates: LineChart,
  settings: Settings,
} as const

interface HomeSidebarProps {
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

/** Seller workspace nav — only rendered on /manage. */
const HomeSidebar = ({
  collapsed,
  onCollapsedChange,
  mobileOpen = false,
  onMobileOpenChange,
}: HomeSidebarProps) => {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )
  const userSettingQuery = useUserSetting(isLogin)
  const username = userSettingQuery.data?.username || ''

  const manageBase = username ? `/manage/${username}` : '/manage'
  const activeTab =
    typeof router.query.tab === 'string' && router.query.tab
      ? router.query.tab
      : 'products'

  useEffect(() => {
    const close = () => onMobileOpenChange?.(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events, onMobileOpenChange])

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  const tabHref = (tabId: string) => `${manageBase}?tab=${tabId}`

  const isTabActive = (tabId: string) => {
    if (!router.pathname.startsWith('/manage')) return false
    return activeTab === tabId
  }

  const items = useMemo(
    () =>
      MANAGE_TAB_DATAS.map((item) => ({
        ...item,
        icon: TAB_ICONS[item.tabId as keyof typeof TAB_ICONS] ?? Package,
      })),
    []
  )

  const renderNav = (opts: { iconOnly: boolean; showCollapse: boolean }) => (
    <>
      <SidebarHeader collapsed={opts.iconOnly} />

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2.5 py-3">
        {!opts.iconOnly ? (
          <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Seller
          </p>
        ) : null}

        {items.map((item) => {
          const active = isTabActive(item.tabId)
          return (
            <Link
              key={item.tabId}
              href={tabHref(item.tabId)}
              title={opts.iconOnly ? item.title : undefined}
              onClick={() => onMobileOpenChange?.(false)}
            >
              <div
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150',
                  opts.iconOnly ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5',
                  active
                    ? 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon
                  className={cn(
                    'h-5 w-5 shrink-0',
                    active ? 'text-sky-500 dark:text-sky-300' : 'text-muted-foreground'
                  )}
                />
                {!opts.iconOnly && (
                  <>
                    <span className="truncate">{item.title}</span>
                    {active ? (
                      <div className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                    ) : null}
                  </>
                )}
              </div>
            </Link>
          )
        })}

        <div className={cn('my-2 border-t border-border', opts.iconOnly ? 'mx-2' : 'mx-3')} />

        <Link href="/" onClick={() => onMobileOpenChange?.(false)}>
          <div
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-xl text-sm font-medium text-muted-foreground transition-all duration-150 hover:bg-muted hover:text-foreground',
              opts.iconOnly ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5'
            )}
            title={opts.iconOnly ? 'Storefront' : undefined}
          >
            <Store className="h-5 w-5 shrink-0" />
            {!opts.iconOnly && <span>Storefront</span>}
          </div>
        </Link>
      </nav>

      {opts.showCollapse && (
        <div className={cn('px-2.5 pb-2', opts.iconOnly && 'flex justify-center')}>
          <button
            type="button"
            onClick={() => onCollapsedChange(!collapsed)}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {opts.iconOnly ? (
              <PanelLeftOpen className="mx-auto h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      )}

      <div className={cn('border-t border-border p-3', opts.iconOnly && 'px-2')}>
        <Button
          className={cn(
            'h-11 gap-2 bg-sky-500 font-semibold text-white hover:bg-sky-600',
            opts.iconOnly ? 'w-full px-0' : 'w-full'
          )}
          title="Create listing"
          onClick={() => goCreateProduct(router, isLogin)}
        >
          <Plus className="h-5 w-5 shrink-0" />
          {!opts.iconOnly && <span>Create listing</span>}
        </Button>
      </div>
    </>
  )

  return (
    <>
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 hidden h-full flex-col border-r border-border bg-card shadow-sm transition-all duration-200 lg:flex',
          collapsed ? 'w-[72px]' : 'w-60'
        )}
      >
        {renderNav({ iconOnly: collapsed, showCollapse: true })}
      </aside>

      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={() => onMobileOpenChange?.(false)}
        aria-hidden={!mobileOpen}
      />

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-full w-[min(100%,16rem)] flex-col border-r border-border bg-card shadow-xl transition-transform duration-200 lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-hidden={!mobileOpen}
      >
        <div className="absolute right-3 top-3 z-10">
          <button
            type="button"
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            onClick={() => onMobileOpenChange?.(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {renderNav({ iconOnly: false, showCollapse: false })}
      </aside>
    </>
  )
}

export default HomeSidebar
