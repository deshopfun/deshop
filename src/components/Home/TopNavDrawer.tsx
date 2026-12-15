import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import {
  Bell,
  Heart,
  History,
  MessageCircleMore,
  X,
  House,
  BadgeDollarSign,
  LifeBuoy,
  Scale,
  Shield,
  FileText,
  Radius,
  Users,
} from 'lucide-react'
import { SiteLogo } from '@/components/Logo/SiteLogo'
import { PRODUCT_CATEGORY_TREE, buildExploreCategoryHref } from '@/packages/constants'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useChatUnreadTotal } from '@/hooks/queries/useChat'
import { useNotifications } from '@/hooks/queries/useNotifications'
import { GetImgSrcByProductType } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { cn } from '@/lib/utils'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const moreLinks = [
  { label: 'Help Center', href: '/support', icon: LifeBuoy },
  { label: 'Fees', href: '/docs/fees', icon: BadgeDollarSign },
  { label: 'Blockchain', href: '/blockchain', icon: Radius },
  { label: 'Documentation', href: 'https://docs.deshop.space', icon: FileText, external: true },
  { label: 'Privacy', href: '/docs/privacy-policy', icon: Shield },
  { label: 'Terms', href: '/docs/terms-and-conditions', icon: Scale },
]

/** Mobile drawer: essentials + category L2 tiles. */
const TopNavDrawer = ({ open, onOpenChange }: Props) => {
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

  useEffect(() => {
    const close = () => onOpenChange(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events, onOpenChange])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  const isActive = (href: string) => {
    if (href === '/') return router.pathname === '/'
    return router.pathname === href || router.pathname.startsWith(href + '/')
  }

  const primary = [
    { label: 'Home', href: '/', icon: House },
    { label: 'Chat', href: '/chat', icon: MessageCircleMore, badge: isLogin ? unreadTotal : 0 },
    ...(isLogin
      ? [
          { label: 'Favorites', href: '/collect', icon: Heart },
          { label: 'Following', href: '/following', icon: Users },
          { label: 'History', href: '/history', icon: History },
          {
            label: 'Notifications',
            href: '/notification',
            icon: Bell,
            badge: notifUnread,
          },
        ]
      : []),
  ]

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={() => onOpenChange(false)}
        aria-hidden={!open}
      />

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-full w-[min(100%,20rem)] flex-col border-r border-border bg-card shadow-xl transition-transform duration-200 lg:hidden',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between border-b border-border p-3 pr-2">
          <SiteLogo collapsed={false} className="!p-1" />
          <button
            type="button"
            aria-label="Close menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
          <div className="flex flex-col gap-0.5">
            {primary.map((item) => {
              const active = isActive(item.href)
              const badge = 'badge' in item ? (item.badge as number) : 0
              const unreadLabel = badge > 99 ? '99+' : String(badge)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {badge > 0 ? (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-semibold text-white">
                      {unreadLabel}
                    </span>
                  ) : null}
                </Link>
              )
            })}
          </div>

          <div className="space-y-4">
            {PRODUCT_CATEGORY_TREE.map((aisle) => (
              <div key={aisle.id}>
                <Link
                  href={buildExploreCategoryHref(aisle.id)}
                  onClick={() => onOpenChange(false)}
                  className="mb-2 block px-3 text-xs font-semibold uppercase tracking-wider text-foreground hover:text-sky-600"
                >
                  {aisle.label}
                </Link>
                {aisle.children?.length ? (
                  <div className="grid grid-cols-1 gap-1">
                    {aisle.children.map((child) => (
                      <Link
                        key={child.id}
                        href={buildExploreCategoryHref(child.id)}
                        onClick={() => onOpenChange(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md bg-muted">
                          <RemoteImage
                            src={GetImgSrcByProductType(child.id)}
                            alt=""
                            fill
                            sizes="32px"
                            className="object-contain p-1"
                          />
                        </span>
                        <span className="line-clamp-2 leading-snug">{child.label}</span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              More
            </p>
            <div className="flex flex-col gap-0.5">
              {moreLinks.map((item) =>
                item.external ? (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onOpenChange(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                )
              )}
            </div>
          </div>
        </nav>
      </aside>
    </>
  )
}

export default TopNavDrawer