import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  House,
  CircleEllipsis,
  PanelLeftClose,
  PanelLeftOpen,
  Compass,
  Radius,
  MessageCircleMore,
  X,
  Heart,
  History,
  Bell,
  FileText,
  Scale,
  BadgeDollarSign,
  LifeBuoy,
  Shield,
} from 'lucide-react'
import SidebarHeader from './SidebarHeader'
import SidebarFooter from './SidebarFooter'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useChatUnreadTotal } from '@/hooks/queries/useChat'
import { useNotifications } from '@/hooks/queries/useNotifications'

type NavItem = {
  label: string
  href: string
  icon: typeof House
  loginOnly?: boolean
}

const primaryNav: NavItem[] = [
  { label: 'Home', href: '/', icon: House },
  { label: 'Explore', href: '/explore', icon: Compass },
  { label: 'Chat', href: '/chat', icon: MessageCircleMore },
  { label: 'Favorites', href: '/collect', icon: Heart, loginOnly: true },
  { label: 'History', href: '/history', icon: History, loginOnly: true },
  { label: 'Notifications', href: '/notification', icon: Bell, loginOnly: true },
]

const moreItems: {
  label: string
  href: string
  icon: typeof House
  external?: boolean
}[] = [
  { label: 'Blockchain', href: '/blockchain', icon: Radius },
  { label: 'Help Center', href: '/support', icon: LifeBuoy },
  { label: 'Fees', href: '/docs/fees', icon: BadgeDollarSign },
  { label: 'Documentation', href: 'https://docs.deshop.space', icon: FileText, external: true },
  { label: 'Privacy Policy', href: '/docs/privacy-policy', icon: Shield },
  { label: 'Terms of Use', href: '/docs/terms-and-conditions', icon: Scale },
  {
    label: 'Status',
    href: 'https://deshop.instatus.com',
    icon: CircleEllipsis,
    external: true,
  },
]

interface HomeSidebarProps {
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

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
  const { unreadTotal } = useChatUnreadTotal(isLogin)
  const notificationsQuery = useNotifications(isLogin)
  const notifUnread = useMemo(
    () => (notificationsQuery.data ?? []).filter((n) => n.is_read === 'false').length,
    [notificationsQuery.data]
  )

  const navItems = useMemo(
    () => primaryNav.filter((item) => !item.loginOnly || isLogin),
    [isLogin]
  )

  const isActive = (href: string) => {
    if (href === '/') return router.pathname === '/'
    return router.pathname === href || router.pathname.startsWith(href + '/')
  }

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

  const openMoreLink = (href: string, external?: boolean) => {
    onMobileOpenChange?.(false)
    if (external || href.startsWith('http')) {
      window.open(href, '_blank', 'noopener,noreferrer')
      return
    }
    void router.push(href)
  }

  const renderNav = (opts: { iconOnly: boolean; showCollapse: boolean }) => (
    <>
      <SidebarHeader collapsed={opts.iconOnly} />

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2.5 py-3">
        {navItems.map((item) => {
          const active = isActive(item.href)
          const chatUnread = item.href === '/chat' && isLogin && unreadTotal > 0
          const bellUnread = item.href === '/notification' && isLogin && notifUnread > 0
          const badgeCount = chatUnread ? unreadTotal : bellUnread ? notifUnread : 0
          const unreadLabel = badgeCount > 99 ? '99+' : String(badgeCount)
          const showBadge = badgeCount > 0

          return (
            <Link
              key={item.href}
              href={item.href}
              title={
                opts.iconOnly
                  ? showBadge
                    ? `${item.label} (${unreadLabel} unread)`
                    : item.label
                  : undefined
              }
              aria-label={showBadge ? `${item.label}, ${unreadLabel} unread` : undefined}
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
                <span className="relative shrink-0">
                  <item.icon
                    className={cn(
                      'h-5 w-5',
                      active ? 'text-sky-500 dark:text-sky-300' : 'text-muted-foreground'
                    )}
                  />
                  {showBadge && opts.iconOnly ? (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-0.5 text-[9px] font-semibold leading-none text-white">
                      {unreadLabel}
                    </span>
                  ) : null}
                </span>
                {!opts.iconOnly && (
                  <>
                    <span className="truncate">{item.label}</span>
                    {showBadge ? (
                      <span className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-semibold text-white">
                        {unreadLabel}
                      </span>
                    ) : active ? (
                      <div className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                    ) : null}
                  </>
                )}
              </div>
            </Link>
          )
        })}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title={opts.iconOnly ? 'More' : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150',
                opts.iconOnly ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5',
                'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <CircleEllipsis className="h-5 w-5 shrink-0 text-muted-foreground" />
              {!opts.iconOnly && <span>More</span>}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="end" className="w-52">
            {moreItems.map((item, index) => (
              <div key={item.href}>
                {index === 2 ? <DropdownMenuSeparator /> : null}
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => openMoreLink(item.href, item.external)}
                >
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                  {item.label}
                </DropdownMenuItem>
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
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

      <SidebarFooter collapsed={opts.iconOnly} />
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
