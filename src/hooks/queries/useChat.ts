import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { Conversation, ConversationMessage, ProfileType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export const chatKeys = {
  conversations: ['chat', 'conversations'] as const,
  followings: ['chat', 'followings'] as const,
  messages: (conversationId: number) => ['chat', 'messages', conversationId] as const,
}

export function sumChatUnread(conversations: Conversation[] | undefined | null): number {
  return (conversations ?? []).reduce((sum, c) => sum + Math.max(0, Number(c.unread_count) || 0), 0)
}

export function useChatConversations(enabled = true, opts?: { refetchIntervalMs?: number }) {
  return useQuery({
    queryKey: chatKeys.conversations,
    enabled,
    refetchInterval: opts?.refetchIntervalMs,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const response = (await axios.get(Http.chat_conversation)) as ApiResponse<Conversation[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load conversations'))
      return response.data ?? []
    },
  })
}

/** Total unread messages across conversations — for nav badges. */
export function useChatUnreadTotal(enabled = true) {
  const query = useChatConversations(enabled, { refetchIntervalMs: enabled ? 30_000 : undefined })
  return {
    ...query,
    unreadTotal: sumChatUnread(query.data),
  }
}

export function useChatFollowings(enabled = true) {
  return useQuery({
    queryKey: chatKeys.followings,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.follow)) as ApiResponse<ProfileType[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load followings'))
      return response.data ?? []
    },
  })
}

export function useChatMessages(conversationId: number | null, enabled = true) {
  return useQuery({
    queryKey: chatKeys.messages(conversationId ?? 0),
    enabled: enabled && conversationId != null,
    refetchOnMount: 'always',
    queryFn: async () => {
      const response = (await axios.get(Http.chat_conversation_message, {
        params: { conversation_id: conversationId },
      })) as ApiResponse<ConversationMessage[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load messages'))
      return response.data ?? []
    },
  })
}

export type SendChatMessageInput = {
  conversation_id: number
  content: string
  content_type?: string
  client_message_id: string
}

export type SendChatMessageResult = {
  message_id: number
  conversation_id: number
  client_message_id: string
  sender_uuid: string
  content: string
  content_type: string
  create_time: number
}

export function useSendChatMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: SendChatMessageInput) => {
      const response = (await axios.post(Http.chat_conversation_message, {
        conversation_id: String(payload.conversation_id),
        content: payload.content,
        content_type: payload.content_type || 'text',
        client_message_id: payload.client_message_id,
      })) as ApiResponse<SendChatMessageResult>
      if (!response.result || !response.data) {
        throw new Error(toUserMessage(response.message, 'Failed to send message'))
      }
      return response.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData<ConversationMessage[]>(
        chatKeys.messages(data.conversation_id),
        (prev) => {
          const list = prev ?? []
          const idx = list.findIndex(
            (m) => m.client_message_id && m.client_message_id === data.client_message_id
          )
          const nextMsg: ConversationMessage = {
            conversation_id: data.conversation_id,
            message_id: data.message_id,
            client_message_id: data.client_message_id,
            sender_uuid: data.sender_uuid,
            content: data.content,
            content_type: data.content_type || 'text',
            create_time: data.create_time,
            message_status: 'sent',
          }
          if (idx >= 0) {
            const copy = [...list]
            copy[idx] = { ...copy[idx], ...nextMsg }
            return copy
          }
          return [...list, nextMsg]
        }
      )
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversations })
    },
  })
}

export function useCreateConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (peer_uuid: string) => {
      const response = (await axios.post(Http.chat_conversation, {
        peer_uuid,
      })) as ApiResponse<Conversation[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to start chat'))
      return response.data ?? []
    },
    onSuccess: (data) => {
      queryClient.setQueryData(chatKeys.conversations, data)
    },
  })
}

export function useDeleteConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (conversation_id: number) => {
      const response = (await axios.delete(Http.chat_conversation, {
        params: { conversation_id },
      })) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to delete chat'))
      return response
    },
    onSuccess: (_data, conversation_id) => {
      queryClient.setQueryData<Conversation[]>(chatKeys.conversations, (prev) =>
        (prev ?? []).filter((c) => c.conversation_id !== conversation_id)
      )
    },
  })
}
