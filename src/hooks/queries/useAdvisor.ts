import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type AdvisorRecommendation = {
  product_id: number
  slug: string
  title: string
  vendor: string
  product_type?: string
  is_promote?: string
  reason: string
  score: number
}

export type AdvisorCompareRow = {
  product_id: number
  slug: string
  title: string
  vendor: string
  product_type?: string
  specs: Record<string, string>
}

export type AdvisorChatResult = {
  reply: string
  mode: string
  product_type: string
  recommendations: AdvisorRecommendation[]
  compare_labels: string[]
  compare_rows: AdvisorCompareRow[]
  suggested_prompts: string[]
  compare_path: string
  session_id?: number
}

export type AdvisorSessionSummary = {
  session_id: number
  title: string
  updated_at: string
  created_at: string
}

export type AdvisorHistoryMessage = {
  role: 'user' | 'assistant' | string
  content: string
  data?: AdvisorChatResult
  created_at: string
}

export type AdvisorSessionDetail = {
  session_id: number
  title: string
  messages: AdvisorHistoryMessage[]
}

export const advisorKeys = {
  sessions: ['advisor', 'sessions'] as const,
  session: (id: number) => ['advisor', 'session', id] as const,
}

export function useAdvisorChat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      message: string
      product_type?: string
      session_id?: number
    }) => {
      const response = (await axios.post(Http.advisor_chat, {
        message: payload.message,
        product_type: payload.product_type || 'ALL',
        session_id: payload.session_id || 0,
      })) as ApiResponse<AdvisorChatResult>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Advisor failed'))
      }
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: advisorKeys.sessions })
    },
  })
}

export function useAdvisorSessions(enabled = true) {
  return useQuery({
    queryKey: advisorKeys.sessions,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.advisor_sessions)) as ApiResponse<
        AdvisorSessionSummary[]
      >
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load history'))
      }
      return response.data ?? []
    },
  })
}

export function useAdvisorSessionMessages(sessionId: number, enabled = true) {
  return useQuery({
    queryKey: advisorKeys.session(sessionId),
    enabled: enabled && sessionId > 0,
    queryFn: async () => {
      const response = (await axios.get(Http.advisor_session_messages, {
        params: { session_id: sessionId },
      })) as ApiResponse<AdvisorSessionDetail>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load conversation'))
      }
      return response.data
    },
  })
}
