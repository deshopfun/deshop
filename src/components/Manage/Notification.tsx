import { useSnackPresistStore } from '@/lib'
import { NOTIFICATION, NOTIFICATIONS } from '@/packages/constants/notification'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Bell, BellOff, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useShallow } from 'zustand/react/shallow'
import {
  useNotificationSettings,
  useUpdateNotificationSettings,
} from '@/hooks/queries/useNotifications'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const ManageNotification = () => {
  const settingsQuery = useNotificationSettings()
  const updateSettings = useUpdateNotificationSettings()
  const notification = settingsQuery.data ?? ''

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

  useEffect(() => {
    if (settingsQuery.isError) {
      showError(
        (settingsQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsQuery.isError, settingsQuery.error])

  const isEnabled = (id: number) => notification.split(',').filter(Boolean).includes(String(id))

  const enabledCount = NOTIFICATIONS.filter((n) => isEnabled(n.id)).length

  const onChangeNotification = async (id: number) => {
    try {
      const arr = notification.split(',').filter(Boolean)
      const newNotification =
        id === 0
          ? ''
          : arr.includes(String(id))
            ? arr.filter((i) => i !== String(id)).join(',')
            : [...arr, String(id)].join(',')

      await updateSettings.mutateAsync(newNotification)
      showSuccess(id === 0 ? 'All notifications disabled' : 'Updated successfully')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  if (settingsQuery.isLoading) {
    return (
      <div className="flex min-h-[20vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Loading settings…</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Notification Settings</h3>
            <p className="text-xs text-muted-foreground">
              {enabledCount} of {NOTIFICATIONS.length} enabled
            </p>
          </div>
        </div>

        {enabledCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs text-red-500 hover:bg-red-500/10 hover:text-red-500"
            onClick={() => onChangeNotification(0)}
            disabled={updateSettings.isPending}
          >
            <BellOff className="h-3.5 w-3.5" />
            Disable all
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
        {NOTIFICATIONS.map((item: NOTIFICATION) => {
          const enabled = isEnabled(item.id)
          return (
            <div
              key={item.id}
              className={cn(
                'flex items-center justify-between gap-4 px-4 py-4 transition-colors sm:px-5',
                enabled ? 'bg-card' : 'bg-muted/30'
              )}
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className={cn(
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                    enabled ? 'bg-sky-500/15 text-sky-600' : 'bg-muted text-muted-foreground/50'
                  )}
                >
                  <Bell className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p
                    className={cn(
                      'text-sm font-medium transition-colors',
                      enabled ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                  <p
                    className={cn(
                      'mt-1 text-xs font-medium',
                      enabled ? 'text-emerald-500' : 'text-muted-foreground'
                    )}
                  >
                    {enabled ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
              </div>

              <Switch
                checked={enabled}
                onCheckedChange={() => onChangeNotification(item.id)}
                disabled={updateSettings.isPending}
              />
            </div>
          )
        })}
      </div>

      {enabledCount === 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3">
          <BellOff className="h-5 w-5 shrink-0 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            All notifications are disabled. Enable some to stay updated.
          </p>
        </div>
      )}
    </div>
  )
}

export default ManageNotification
