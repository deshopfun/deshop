import { useMutation } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type SupportCategory =
  | 'payment'
  | 'order'
  | 'account'
  | 'product'
  | 'wallet'
  | 'other'

export type CreateSupportTicketPayload = {
  name: string
  email: string
  category: SupportCategory
  subject: string
  message: string
}

export type CreateSupportTicketResult = {
  ticket_no: string
  status: string
}

export function useCreateSupportTicket() {
  return useMutation({
    mutationFn: async (payload: CreateSupportTicketPayload) => {
      const response = (await axios.post(Http.support, payload)) as ApiResponse<CreateSupportTicketResult>
      if (!response.result || !response.data?.ticket_no) {
        throw new Error(toUserMessage(response.message, 'Failed to submit support request'))
      }
      return response.data
    },
  })
}
