import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { NotificationType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type NotificationSettings = {
  notification: string
  telegram_chat_id: string
  telegram_enabled: string
  telegram_bot_link: string
  telegram_configured: string
  alert_webhook_url: string
  alert_webhook_secret: string
  alert_webhook_enabled: string
  discord_webhook_url: string
  discord_enabled: string
}

export type UpdateNotificationSettingsInput = {
  notification: string
  telegram_chat_id?: string
  telegram_enabled?: string
  alert_webhook_url?: string
  alert_webhook_secret?: string
  alert_webhook_enabled?: string
  discord_webhook_url?: string
  discord_enabled?: string
}

export const notificationKeys = {
  list: ['notifications', 'list'] as const,
  settings: ['notifications', 'settings'] as const,
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: notificationKeys.list,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(
        Http.user_notification
      )) as ApiResponse<NotificationType[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load notifications'))
      return response.data || []
    },
  })
}

export function useNotificationSettings(enabled = true) {
  return useQuery({
    queryKey: notificationKeys.settings,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(
        Http.user_notification_setting
      )) as ApiResponse<NotificationSettings>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load settings'))
      return {
        notification: response.data?.notification ?? '',
        telegram_chat_id: response.data?.telegram_chat_id ?? '',
        telegram_enabled: response.data?.telegram_enabled ?? 'false',
        telegram_bot_link: response.data?.telegram_bot_link ?? '',
        telegram_configured: response.data?.telegram_configured ?? 'false',
        alert_webhook_url: response.data?.alert_webhook_url ?? '',
        alert_webhook_secret: response.data?.alert_webhook_secret ?? '',
        alert_webhook_enabled: response.data?.alert_webhook_enabled ?? 'false',
        discord_webhook_url: response.data?.discord_webhook_url ?? '',
        discord_enabled: response.data?.discord_enabled ?? 'false',
      } satisfies NotificationSettings
    },
  })
}

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateNotificationSettingsInput) => {
      const response = (await axios.put(Http.user_notification_setting, input)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Update failed'))
      return response
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.settings })
    },
  })
}

export function useTestTelegramNotification() {
  return useMutation({
    mutationFn: async (telegram_chat_id?: string) => {
      const response = (await axios.post(Http.user_telegram_test, {
        telegram_chat_id: telegram_chat_id || undefined,
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Telegram test failed'))
      }
      return response
    },
  })
}

export function useTestAlertWebhook() {
  return useMutation({
    mutationFn: async (input?: { alert_webhook_url?: string; alert_webhook_secret?: string }) => {
      const response = (await axios.post(Http.user_alert_webhook_test, {
        alert_webhook_url: input?.alert_webhook_url || undefined,
        alert_webhook_secret: input?.alert_webhook_secret || undefined,
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Alert webhook test failed'))
      }
      return response
    },
  })
}

export function useTestDiscordNotification() {
  return useMutation({
    mutationFn: async (discord_webhook_url?: string) => {
      const response = (await axios.post(Http.user_discord_test, {
        discord_webhook_url: discord_webhook_url || undefined,
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Discord test failed'))
      }
      return response
    },
  })
}

export function useMarkNotificationSeen() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { kind: string; notification_id?: number }) => {
      const response = (await axios.put(Http.user_notification, {
        kind: payload.kind,
        notification_id: payload.kind === 'single' ? payload.notification_id : undefined,
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, "Couldn't update notification."))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.list })
    },
  })
}
