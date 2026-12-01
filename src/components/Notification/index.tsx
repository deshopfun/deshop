import { useRouter } from 'next/router'
import { navigateTo } from '@/utils/navigate'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useEffect, useMemo, useState } from 'react'
import { NOTIFICATIONS } from '@/packages/constants/notification'
import { NotificationType } from '@/utils/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Bell,
  BellOff,
  CheckCheck,
  CreditCard,
  ExternalLink,
  Eye,
  Loader2,
  Package,
  Server,
  Settings,
  ShoppingBag,
  Sparkles,
  UserRound,
  CalendarDays,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useShallow } from 'zustand/react/shallow'
import { useMarkNotificationSeen, useNotifications } from '@/hooks/queries/useNotifications'
import { useUserSetting } from '@/hooks/queries/useUserSetting'
import { getSiteOrigin } from '@/utils/seo'
import { toStoryDate } from '@/utils/storyTime'
import Link from 'next/link'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const TYPE_ICONS: Record<string, typeof Bell> = {
  version: Sparkles,
  account: UserRound,
  product: Package,
  payment: CreditCard,
  order: ShoppingBag,
  daily: CalendarDays,
  server: Server,
}

function formatRelativeTime(timestamp: number): string {
  const date = toStoryDate(timestamp)
  if (!date) return ''
  const diffMs = Date.now() - date.getTime()
  const sec = Math.round(diffMs / 1000)
  if (sec < 60) return 'Just now'
  const min = Math.round(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.round(hr / 24)
  if (day < 7) return `${day}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatExactTime(timestamp: number): string {
  const date = toStoryDate(timestamp)
  if (!date) return ''
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const Notification = () => {
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState<string | 'all'>('all')
  const markSeen = useMarkNotificationSeen()

  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )

  const userSettingQuery = useUserSetting(isLogin)
  const username = userSettingQuery.data?.username

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }
  const showSuccess = (msg: string) => {
    setSnackSeverity('success')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const notificationsQuery = useNotifications(isLogin)

  useEffect(() => {
    if (notificationsQuery.isError) {
      showError(
        (notificationsQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationsQuery.isError])

  const notifications: NotificationType[] = useMemo(() => {
    const origin = getSiteOrigin()
    return (
      notificationsQuery.data?.map((item: NotificationType) => ({
        ...item,
        url: item.url?.startsWith('http') ? item.url : origin + (item.url || ''),
      })) || []
    )
  }, [notificationsQuery.data])

  const onClickSeen = async (kind: string, id?: number, silent = false) => {
    try {
      await markSeen.mutateAsync({ kind, notification_id: id })
      if (!silent) showSuccess(kind === 'all' ? 'All marked as seen' : 'Marked as seen')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const unreadCount = notifications.filter((n) => n.is_read === 'false').length

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const row of notifications) {
      map[row.notification_type] = (map[row.notification_type] || 0) + 1
    }
    return map
  }, [notifications])

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'all') return notifications
    return notifications.filter((row) => row.notification_type === activeFilter)
  }, [notifications, activeFilter])

  const settingsHref = username
    ? `/manage/${username}?tab=notifications`
    : '/support'

  const openNotification = async (row: NotificationType) => {
    if (row.is_read === 'false') {
      await onClickSeen('single', row.notification_id, true)
    }
    navigateTo(router, row.url)
  }

  const loading = notificationsQuery.isLoading || (notificationsQuery.isFetching && !notificationsQuery.data)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-2 sm:py-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Notifications
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {loading
                  ? 'Loading…'
                  : unreadCount > 0
                    ? `${unreadCount} unread · stay on top of orders, payments, and updates`
                    : 'All caught up — nothing new right now'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" className="h-9 rounded-xl gap-1.5">
              <Link href={settingsHref}>
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </Button>
            {notifications.length > 0 && unreadCount > 0 && (
              <Button
                className="h-9 gap-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
                disabled={markSeen.isPending}
                onClick={() => onClickSeen('all')}
              >
                {markSeen.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCheck className="h-4 w-4" />
                )}
                Mark all as seen
              </Button>
            )}
          </div>
        </div>
      </div>

      {notifications.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={cn(
              'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
              activeFilter === 'all'
                ? 'border-sky-500 bg-sky-500 text-white'
                : 'border-border bg-card text-muted-foreground hover:border-sky-500/40 hover:text-sky-600'
            )}
          >
            All
            <span className="ml-1 opacity-80">{notifications.length}</span>
          </button>
          {NOTIFICATIONS.map((type) => {
            const count = typeCounts[type.uniqueId] || 0
            if (count === 0) return null
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setActiveFilter(type.uniqueId)}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  activeFilter === type.uniqueId
                    ? 'border-sky-500 bg-sky-500 text-white'
                    : 'border-border bg-card text-muted-foreground hover:border-sky-500/40 hover:text-sky-600'
                )}
              >
                {type.title}
                <span className="ml-1 opacity-80">{count}</span>
              </button>
            )
          })}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse gap-4 rounded-2xl border border-border bg-card p-4"
            >
              <div className="mt-1 h-10 w-10 shrink-0 rounded-xl bg-muted" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-2/5 rounded bg-muted" />
                <div className="h-3 w-4/5 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredNotifications.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {filteredNotifications.map((row, i) => {
            const isUnread = row.is_read === 'false'
            const notifType = NOTIFICATIONS.find((n) => n.uniqueId === row.notification_type)
            const TypeIcon = TYPE_ICONS[row.notification_type] || Bell

            return (
              <div
                key={row.notification_id ?? i}
                className={cn(
                  'group flex items-start gap-3 rounded-2xl border p-4 transition-all duration-200 sm:gap-4',
                  isUnread
                    ? 'border-sky-500/25 bg-sky-500/[0.06] shadow-sm'
                    : 'border-border bg-card opacity-90 hover:opacity-100'
                )}
              >
                <div
                  className={cn(
                    'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    isUnread ? 'bg-sky-500/15 text-sky-600' : 'bg-muted text-muted-foreground'
                  )}
                >
                  <TypeIcon className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      {isUnread && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-sky-500" aria-hidden />
                      )}
                      <span
                        className={cn(
                          'text-sm font-semibold',
                          isUnread ? 'text-foreground' : 'text-foreground/80'
                        )}
                      >
                        {row.title}
                      </span>
                      {notifType && (
                        <Badge
                          variant="secondary"
                          className="border-border bg-background/60 text-xs font-medium text-muted-foreground"
                        >
                          {notifType.title}
                        </Badge>
                      )}
                    </div>
                    <time
                      className="shrink-0 text-xs text-muted-foreground"
                      dateTime={toStoryDate(row.create_time)?.toISOString()}
                      title={formatExactTime(row.create_time)}
                    >
                      {formatRelativeTime(row.create_time)}
                    </time>
                  </div>

                  {row.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {row.description}
                    </p>
                  )}

                  {row.content &&
                    row.content.trim() !== '' &&
                    row.content.trim() !== (row.description || '').trim() && (
                      <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-sm text-foreground/75">
                        {row.content}
                      </p>
                    )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 rounded-lg text-xs"
                      onClick={() => void openNotification(row)}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View
                    </Button>
                    {isUnread && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 gap-1.5 rounded-lg text-xs text-sky-600 hover:bg-sky-500/10 hover:text-sky-600"
                        disabled={markSeen.isPending}
                        onClick={() => onClickSeen('single', row.notification_id)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Mark as seen
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <BellOff className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="font-semibold text-foreground">
            {activeFilter === 'all'
              ? 'No notifications yet'
              : 'No notifications in this category'}
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {activeFilter === 'all'
              ? "Order updates, payments, reviews, and account alerts will show up here."
              : 'Try another filter, or check back later.'}
          </p>
          {activeFilter !== 'all' ? (
            <Button
              variant="outline"
              className="mt-5 rounded-xl"
              onClick={() => setActiveFilter('all')}
            >
              Show all
            </Button>
          ) : (
            <Button asChild variant="outline" className="mt-5 rounded-xl gap-1.5">
              <Link href={settingsHref}>
                <Settings className="h-4 w-4" />
                Notification settings
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export default Notification
