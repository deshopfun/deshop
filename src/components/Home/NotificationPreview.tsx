import { useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { Bell, CheckCheck, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useMarkNotificationSeen, useNotifications } from '@/hooks/queries/useNotifications'
import { navigateTo } from '@/utils/navigate'
import { toStoryDate } from '@/utils/storyTime'
import { cn } from '@/lib/utils'
import type { NotificationType } from '@/utils/types'

const ICON_BTN =
  'h-9 w-9 sm:h-10 sm:w-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-sky-500/10'
const ICON = 'h-5 w-5'
const PREVIEW_LIMIT = 6

function formatRelativeTime(timestamp: number): string {
  const date = toStoryDate(timestamp)
  if (!date) return ''
  const diffMs = Date.now() - date.getTime()
  const sec = Math.round(diffMs / 1000)
  if (sec < 60) return 'Just now'
  const min = Math.round(sec / 60)
  if (min < 60) return `${min}m`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h`
  const day = Math.round(hr / 24)
  if (day < 7) return `${day}d`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

type Props = {
  unreadCount: number
  unreadLabel: (n: number) => string
  active?: boolean
  className?: string
}

const NotificationPreview = ({ unreadCount, unreadLabel, active, className }: Props) => {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const notificationsQuery = useNotifications(true)
  const markSeen = useMarkNotificationSeen()

  const items = useMemo(() => {
    const list = notificationsQuery.data ?? []
    const unread = list.filter((n) => n.is_read === 'false')
    const read = list.filter((n) => n.is_read !== 'false')
    return [...unread, ...read].slice(0, PREVIEW_LIMIT)
  }, [notificationsQuery.data])

  const loading = notificationsQuery.isLoading && !notificationsQuery.data

  const openRow = async (row: NotificationType) => {
    setOpen(false)
    if (row.is_read === 'false') {
      try {
        await markSeen.mutateAsync({ kind: 'single', notification_id: row.notification_id })
      } catch {
        /* still navigate */
      }
    }
    navigateTo(router, row.url || '/notification')
  }

  const markAll = async () => {
    try {
      await markSeen.mutateAsync({ kind: 'all' })
    } catch {
      /* ignore — list refetch still happens on success */
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            ICON_BTN,
            'relative',
            active && 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
            className
          )}
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadLabel(unreadCount)} unread`
              : 'Notifications'
          }
        >
          <Bell className={ICON} />
          {unreadCount > 0 ? (
            <Badge className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center bg-red-500 px-1 text-[10px] hover:bg-red-500">
              {unreadLabel(unreadCount)}
            </Badge>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[min(calc(100vw-1.5rem),22rem)] overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <p className="text-sm font-semibold text-foreground">Notifications</p>
          {unreadCount > 0 ? (
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:underline disabled:opacity-50 dark:text-sky-400"
              disabled={markSeen.isPending}
              onClick={() => void markAll()}
            >
              {markSeen.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <CheckCheck className="h-3 w-3" />
              )}
              Mark all read
            </button>
          ) : null}
        </div>

        <div className="max-h-[min(70vh,22rem)] overflow-y-auto">
          {loading ? (
            <div className="flex flex-col gap-2 p-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex animate-pulse gap-2.5">
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-muted" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="h-3.5 w-3/5 rounded bg-muted" />
                    <div className="h-3 w-full rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No notifications yet
            </p>
          ) : (
            <ul className="flex flex-col py-1">
              {items.map((row) => {
                const unread = row.is_read === 'false'
                return (
                  <li key={row.notification_id}>
                    <button
                      type="button"
                      onClick={() => void openRow(row)}
                      className={cn(
                        'flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-muted/80',
                        unread && 'bg-sky-500/[0.06]'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                          unread ? 'bg-sky-500' : 'bg-transparent'
                        )}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              'line-clamp-1 text-sm',
                              unread ? 'font-semibold text-foreground' : 'font-medium text-foreground/80'
                            )}
                          >
                            {row.title}
                          </span>
                          <time className="shrink-0 text-[11px] text-muted-foreground">
                            {formatRelativeTime(row.create_time)}
                          </time>
                        </span>
                        {row.description ? (
                          <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
                            {row.description}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-border p-2">
          <Link
            href="/notification"
            onClick={() => setOpen(false)}
            className="flex h-9 items-center justify-center rounded-lg text-sm font-medium text-sky-600 hover:bg-sky-500/10 dark:text-sky-400"
          >
            View all notifications
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default NotificationPreview
