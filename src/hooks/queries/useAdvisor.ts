import { useMutation } from '@tanstack/react-query'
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
}

export function useAdvisorChat() {
  return useMutation({
    mutationFn: async (payload: { message: string; product_type?: string }) => {
      const response = (await axios.post(Http.advisor_chat, {
        message: payload.message,
        product_type: payload.product_type || 'ALL',
      })) as ApiResponse<AdvisorChatResult>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Advisor failed'))
      }
      return response.data
    },
  })
}
