import { useSnackPresistStore } from '@/lib'
import { NOTIFICATION, NOTIFICATIONS } from '@/packages/constants/notification'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Bell, BellOff, ExternalLink, Loader2, Radio, Send, Webhook } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ZoneSwitcher } from '@/components/Manage/ZoneSwitcher'
import { useShallow } from 'zustand/react/shallow'
import {
  useNotificationSettings,
  useTestAlertWebhook,
  useTestDiscordNotification,
  useTestTelegramNotification,
  useUpdateNotificationSettings,
} from '@/hooks/queries/useNotifications'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { SiDiscord } from '@icons-pack/react-simple-icons'

const ManageNotification = () => {
  const settingsQuery = useNotificationSettings()
  const updateSettings = useUpdateNotificationSettings()
  const testTelegram = useTestTelegramNotification()
  const testWebhook = useTestAlertWebhook()
  const testDiscord = useTestDiscordNotification()

  const notification = settingsQuery.data?.notification ?? ''
  const botLink = settingsQuery.data?.telegram_bot_link ?? ''
  const serverConfigured = settingsQuery.data?.telegram_configured === 'true'

  const [chatId, setChatId] = useState('')
  const [tgEnabled, setTgEnabled] = useState(false)
  const [webhookUrl, setWebhookUrl] = useState('')
  const [webhookSecret, setWebhookSecret] = useState('')
  const [webhookEnabled, setWebhookEnabled] = useState(false)
  const [discordUrl, setDiscordUrl] = useState('')
  const [discordEnabled, setDiscordEnabled] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [zone, setZone] = useState<'events' | 'channels'>('events')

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

  useEffect(() => {
    if (!settingsQuery.data || hydrated) return
    setChatId(settingsQuery.data.telegram_chat_id || '')
    setTgEnabled(settingsQuery.data.telegram_enabled === 'true')
    setWebhookUrl(settingsQuery.data.alert_webhook_url || '')
    setWebhookSecret(settingsQuery.data.alert_webhook_secret || '')
    setWebhookEnabled(settingsQuery.data.alert_webhook_enabled === 'true')
    setDiscordUrl(settingsQuery.data.discord_webhook_url || '')
    setDiscordEnabled(settingsQuery.data.discord_enabled === 'true')
    setHydrated(true)
  }, [settingsQuery.data, hydrated])

  const isEnabled = (id: number) => notification.split(',').filter(Boolean).includes(String(id))
  const enabledCount = NOTIFICATIONS.filter((n) => isEnabled(n.id)).length
  const busy = updateSettings.isPending || !hydrated

  const persist = async (patch: {
    notification?: string
    telegram_chat_id?: string
    telegram_enabled?: string
    alert_webhook_url?: string
    alert_webhook_secret?: string
    alert_webhook_enabled?: string
    discord_webhook_url?: string
    discord_enabled?: string
  }) => {
    await updateSettings.mutateAsync({
      notification: patch.notification ?? notification,
      telegram_chat_id: patch.telegram_chat_id ?? chatId.trim(),
      telegram_enabled: patch.telegram_enabled ?? (tgEnabled ? 'true' : 'false'),
      alert_webhook_url: patch.alert_webhook_url ?? webhookUrl.trim(),
      alert_webhook_secret: patch.alert_webhook_secret ?? webhookSecret.trim(),
      alert_webhook_enabled: patch.alert_webhook_enabled ?? (webhookEnabled ? 'true' : 'false'),
      discord_webhook_url: patch.discord_webhook_url ?? discordUrl.trim(),
      discord_enabled: patch.discord_enabled ?? (discordEnabled ? 'true' : 'false'),
    })
  }

  const onChangeNotification = async (id: number) => {
    try {
      const arr = notification.split(',').filter(Boolean)
      const newNotification =
        id === 0
          ? ''
          : arr.includes(String(id))
            ? arr.filter((i) => i !== String(id)).join(',')
            : [...arr, String(id)].join(',')

      await persist({ notification: newNotification })
      showSuccess(id === 0 ? 'All notifications disabled' : 'Updated successfully')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const onSaveTelegram = async () => {
    try {
      const trimmed = chatId.trim()
      if (tgEnabled && !trimmed) {
        showError('Enter your Telegram chat id before enabling alerts')
        return
      }
      await persist({
        telegram_chat_id: trimmed,
        telegram_enabled: tgEnabled ? 'true' : 'false',
      })
      showSuccess('Telegram settings saved')
    } catch (e) {
      showError(getErrorMessage(e, 'Failed to save Telegram settings'))
    }
  }

  const onToggleTelegram = async (checked: boolean) => {
    setTgEnabled(checked)
    try {
      const trimmed = chatId.trim()
      if (checked && !trimmed) {
        showError('Enter your Telegram chat id first, then enable alerts')
        setTgEnabled(false)
        return
      }
      await persist({
        telegram_chat_id: trimmed,
        telegram_enabled: checked ? 'true' : 'false',
      })
      showSuccess(checked ? 'Telegram alerts enabled' : 'Telegram alerts disabled')
    } catch (e) {
      setTgEnabled(!checked)
      showError(getErrorMessage(e, 'Failed to update Telegram alerts'))
    }
  }

  const onTestTelegram = async () => {
    try {
      const trimmed = chatId.trim()
      if (!trimmed) {
        showError('Enter a Telegram chat id to test')
        return
      }
      await testTelegram.mutateAsync(trimmed)
      showSuccess('Test message sent — check Telegram')
    } catch (e) {
      showError(getErrorMessage(e, 'Telegram test failed'))
    }
  }

  const onSaveWebhook = async () => {
    try {
      const url = webhookUrl.trim()
      if (webhookEnabled && !url) {
        showError('Enter an alert webhook URL before enabling')
        return
      }
      await persist({
        alert_webhook_url: url,
        alert_webhook_secret: webhookSecret.trim(),
        alert_webhook_enabled: webhookEnabled ? 'true' : 'false',
      })
      showSuccess('Alert webhook saved')
    } catch (e) {
      showError(getErrorMessage(e, 'Failed to save alert webhook'))
    }
  }

  const onToggleWebhook = async (checked: boolean) => {
    setWebhookEnabled(checked)
    try {
      const url = webhookUrl.trim()
      if (checked && !url) {
        showError('Enter an alert webhook URL first, then enable')
        setWebhookEnabled(false)
        return
      }
      await persist({
        alert_webhook_url: url,
        alert_webhook_secret: webhookSecret.trim(),
        alert_webhook_enabled: checked ? 'true' : 'false',
      })
      showSuccess(checked ? 'Alert webhook enabled' : 'Alert webhook disabled')
    } catch (e) {
      setWebhookEnabled(!checked)
      showError(getErrorMessage(e, 'Failed to update alert webhook'))
    }
  }

  const onTestWebhook = async () => {
    try {
      const url = webhookUrl.trim()
      if (!url) {
        showError('Enter an alert webhook URL to test')
        return
      }
      await testWebhook.mutateAsync({
        alert_webhook_url: url,
        alert_webhook_secret: webhookSecret.trim(),
      })
      showSuccess('Test POST sent — check your webhook receiver')
    } catch (e) {
      showError(getErrorMessage(e, 'Alert webhook test failed'))
    }
  }

  const onSaveDiscord = async () => {
    try {
      const url = discordUrl.trim()
      if (discordEnabled && !url) {
        showError('Enter a Discord webhook URL before enabling')
        return
      }
      await persist({
        discord_webhook_url: url,
        discord_enabled: discordEnabled ? 'true' : 'false',
      })
      showSuccess('Discord settings saved')
    } catch (e) {
      showError(getErrorMessage(e, 'Failed to save Discord settings'))
    }
  }

  const onToggleDiscord = async (checked: boolean) => {
    setDiscordEnabled(checked)
    try {
      const url = discordUrl.trim()
      if (checked && !url) {
        showError('Enter a Discord webhook URL first, then enable')
        setDiscordEnabled(false)
        return
      }
      await persist({
        discord_webhook_url: url,
        discord_enabled: checked ? 'true' : 'false',
      })
      showSuccess(checked ? 'Discord alerts enabled' : 'Discord alerts disabled')
    } catch (e) {
      setDiscordEnabled(!checked)
      showError(getErrorMessage(e, 'Failed to update Discord alerts'))
    }
  }

  const onTestDiscord = async () => {
    try {
      const url = discordUrl.trim()
      if (!url) {
        showError('Enter a Discord webhook URL to test')
        return
      }
      await testDiscord.mutateAsync(url)
      showSuccess('Test message sent — check Discord')
    } catch (e) {
      showError(getErrorMessage(e, 'Discord test failed'))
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
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Notification Settings</h3>
            <p className="text-xs text-muted-foreground">
              {enabledCount} of {NOTIFICATIONS.length} event types enabled · channels below use the
              same types
            </p>
          </div>
        </div>

        {enabledCount > 0 && zone === 'events' && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs text-red-500 hover:bg-red-500/10 hover:text-red-500"
            onClick={() => onChangeNotification(0)}
            disabled={busy}
          >
            <BellOff className="h-3.5 w-3.5" />
            Disable all
          </Button>
        )}
      </div>

      <ZoneSwitcher
        value={zone}
        onChange={setZone}
        options={[
          {
            id: 'events',
            label: 'Events',
            icon: Bell,
            accent: 'sky',
            description: 'Choose which in-app event types you want to receive.',
          },
          {
            id: 'channels',
            label: 'Channels',
            icon: Radio,
            accent: 'violet',
            description: 'Push the same event types to Telegram, Discord, or a webhook.',
          },
        ]}
      />

      {zone === 'events' ? (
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
                disabled={busy}
              />
            </div>
          )
        })}
      </div>
      ) : (
      <div className="flex flex-col gap-6">
      {/* Telegram */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600">
              <Send className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">Telegram</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Direct messages via the Deshop bot. Enable Orders / Payments above, then turn this
                on.
              </p>
            </div>
          </div>
          <Switch
            checked={tgEnabled}
            onCheckedChange={(v) => void onToggleTelegram(v)}
            disabled={busy || !serverConfigured}
          />
        </div>
        <div className="space-y-4 px-4 py-4 sm:px-5">
          {!serverConfigured ? (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-700 dark:text-amber-300">
              Telegram bot is not configured on this server.
            </p>
          ) : (
            <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
              <li>
                Open the bot
                {botLink ? (
                  <>
                    {' '}
                    (
                    <a
                      href={botLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-sky-600 hover:underline"
                    >
                      open
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    )
                  </>
                ) : null}{' '}
                and tap Start.
              </li>
              <li>
                Get your chat id via{' '}
                <a
                  href="https://t.me/userinfobot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-600 hover:underline"
                >
                  @userinfobot
                </a>
                .
              </li>
              <li>Save, send a test, then enable.</li>
            </ol>
          )}
          <div className="space-y-2">
            <label htmlFor="tg-chat-id" className="text-xs font-medium text-foreground">
              Chat id
            </label>
            <Input
              id="tg-chat-id"
              inputMode="numeric"
              placeholder="e.g. 123456789"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              disabled={!serverConfigured || busy}
              className="h-10 rounded-xl"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="h-9 rounded-xl"
              onClick={() => void onSaveTelegram()}
              disabled={!serverConfigured || busy}
            >
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-xl"
              onClick={() => void onTestTelegram()}
              disabled={!serverConfigured || testTelegram.isPending || busy}
            >
              {testTelegram.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Send test
            </Button>
          </div>
          <p className={cn('text-xs font-medium', tgEnabled ? 'text-emerald-500' : 'text-muted-foreground')}>
            {tgEnabled ? 'Telegram alerts are on.' : 'Telegram alerts are off.'}
          </p>
        </div>
      </section>

      {/* Alert webhook */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600">
              <Webhook className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">Alert webhook</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                HTTP POST JSON to your URL (n8n, Zapier, custom bot). Separate from product delivery
                webhooks. Optional HMAC header <code className="rounded bg-muted px-1">X-Deshop-Signature</code>.
              </p>
            </div>
          </div>
          <Switch
            checked={webhookEnabled}
            onCheckedChange={(v) => void onToggleWebhook(v)}
            disabled={busy}
          />
        </div>
        <div className="space-y-4 px-4 py-4 sm:px-5">
          <div className="space-y-2">
            <label htmlFor="alert-webhook-url" className="text-xs font-medium text-foreground">
              Webhook URL
            </label>
            <Input
              id="alert-webhook-url"
              type="url"
              placeholder="https://hooks.example.com/deshop-alerts"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              disabled={busy}
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="alert-webhook-secret" className="text-xs font-medium text-foreground">
              Signing secret (optional)
            </label>
            <Input
              id="alert-webhook-secret"
              type="password"
              autoComplete="off"
              placeholder="HMAC-SHA256 secret"
              value={webhookSecret}
              onChange={(e) => setWebhookSecret(e.target.value)}
              disabled={busy}
              className="h-10 rounded-xl"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="h-9 rounded-xl"
              onClick={() => void onSaveWebhook()}
              disabled={busy}
            >
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-xl"
              onClick={() => void onTestWebhook()}
              disabled={testWebhook.isPending || busy}
            >
              {testWebhook.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Webhook className="h-3.5 w-3.5" />
              )}
              Send test
            </Button>
          </div>
          <p
            className={cn(
              'text-xs font-medium',
              webhookEnabled ? 'text-emerald-500' : 'text-muted-foreground'
            )}
          >
            {webhookEnabled ? 'Alert webhook is on.' : 'Alert webhook is off.'}
          </p>
        </div>
      </section>

      {/* Discord */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600">
              <SiDiscord className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">Discord</h4>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Paste a channel Incoming Webhook URL (Server Settings → Integrations → Webhooks).
              </p>
            </div>
          </div>
          <Switch
            checked={discordEnabled}
            onCheckedChange={(v) => void onToggleDiscord(v)}
            disabled={busy}
          />
        </div>
        <div className="space-y-4 px-4 py-4 sm:px-5">
          <div className="space-y-2">
            <label htmlFor="discord-webhook-url" className="text-xs font-medium text-foreground">
              Discord webhook URL
            </label>
            <Input
              id="discord-webhook-url"
              type="url"
              placeholder="https://discord.com/api/webhooks/…"
              value={discordUrl}
              onChange={(e) => setDiscordUrl(e.target.value)}
              disabled={busy}
              className="h-10 rounded-xl"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="h-9 rounded-xl"
              onClick={() => void onSaveDiscord()}
              disabled={busy}
            >
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-xl"
              onClick={() => void onTestDiscord()}
              disabled={testDiscord.isPending || busy}
            >
              {testDiscord.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <SiDiscord className="h-3.5 w-3.5" />
              )}
              Send test
            </Button>
          </div>
          <p
            className={cn(
              'text-xs font-medium',
              discordEnabled ? 'text-emerald-500' : 'text-muted-foreground'
            )}
          >
            {discordEnabled ? 'Discord alerts are on.' : 'Discord alerts are off.'}
          </p>
        </div>
      </section>

      {enabledCount === 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3">
          <BellOff className="h-5 w-5 shrink-0 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            All event types are disabled. Enable Orders / Payments (etc.) under Events to receive
            them in-app and on Telegram / webhook / Discord.
          </p>
        </div>
      )}
      </div>
      )}
    </div>
  )
}

export default ManageNotification
