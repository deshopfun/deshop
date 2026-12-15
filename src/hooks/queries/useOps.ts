import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type OpsSummary = {
  open_tickets: number
  in_progress_tickets: number
  reports_7d: number
  banned_users: number
  delisted_products: number
  late_payment_open?: number
}

export type OpsLatePayment = {
  event_id: number
  event_type: string
  message?: string
  meta?: string
  create_time: number
  order_id?: number
  financial_status?: string
  total_price?: string
  currency?: string
  buyer_username?: string
  seller_username?: string
  can_force_reopen?: boolean
}

export type OpsTicket = {
  ticket_no: string
  user_id: number
  name: string
  email: string
  category: string
  subject: string
  message: string
  status: string
  external_id?: string
  create_time: number
  update_time: number
}

export type OpsReport = {
  id: number
  report_type: string
  bind_id: number
  select: number
  detail: string
  create_time: number
  reporter_username?: string
  reporter_uuid?: string
  product_id?: number
  product_title?: string
  product_slug?: string
  product_status?: string
  moderation_delisted?: boolean
  owner_username?: string
  owner_uuid?: string
  owner_banned?: boolean
  target_username?: string
  target_uuid?: string
  target_banned?: boolean
  ban_reason?: string
}

export type OpsListResult<T> = {
  total: number
  items: T[]
}

export type TicketStatus = 'open' | 'in_progress' | 'closed' | 'synced' | 'all'

export const opsKeys = {
  summary: ['ops', 'summary'] as const,
  tickets: (status: string) => ['ops', 'tickets', status] as const,
  reports: ['ops', 'reports'] as const,
  latePayments: ['ops', 'late-payments'] as const,
}

async function assertOk<T>(response: ApiResponse<T>, fallback: string): Promise<T> {
  if (!response.result) {
    throw new Error(toUserMessage(response.message, fallback))
  }
  return response.data as T
}

export function useOpsSummary(enabled = true) {
  return useQuery({
    queryKey: opsKeys.summary,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.ops_summary)) as ApiResponse<OpsSummary>
      return assertOk(response, 'Failed to load ops summary')
    },
  })
}

export function useOpsTickets(status: TicketStatus = 'all', enabled = true) {
  return useQuery({
    queryKey: opsKeys.tickets(status),
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.ops_tickets, {
        params: { status, limit: 50, offset: 0 },
      })) as ApiResponse<OpsListResult<OpsTicket>>
      return assertOk(response, 'Failed to load tickets')
    },
  })
}

export function useOpsReports(enabled = true) {
  return useQuery({
    queryKey: opsKeys.reports,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.ops_reports, {
        params: { limit: 50, offset: 0 },
      })) as ApiResponse<OpsListResult<OpsReport>>
      return assertOk(response, 'Failed to load reports')
    },
  })
}

export function useOpsLatePayments(enabled = true) {
  return useQuery({
    queryKey: opsKeys.latePayments,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.ops_late_payments, {
        params: { limit: 50, offset: 0 },
      })) as ApiResponse<OpsListResult<OpsLatePayment>>
      return assertOk(response, 'Failed to load late payments')
    },
  })
}

function useOpsInvalidate() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['ops'] })
  }
}

export function useOpsUpdateTicket() {
  const invalidate = useOpsInvalidate()
  return useMutation({
    mutationFn: async (payload: { ticket_no: string; status: string; note?: string }) => {
      const response = (await axios.put(Http.ops_ticket, payload)) as ApiResponse<unknown>
      return assertOk(response, 'Failed to update ticket')
    },
    onSuccess: invalidate,
  })
}

export function useOpsDelistProduct() {
  const invalidate = useOpsInvalidate()
  return useMutation({
    mutationFn: async (payload: { product_id: number; note?: string }) => {
      const response = (await axios.post(Http.ops_product_delist, payload)) as ApiResponse<unknown>
      return assertOk(response, 'Failed to delist product')
    },
    onSuccess: invalidate,
  })
}

export function useOpsRelistProduct() {
  const invalidate = useOpsInvalidate()
  return useMutation({
    mutationFn: async (payload: { product_id: number; note?: string }) => {
      const response = (await axios.post(Http.ops_product_relist, payload)) as ApiResponse<unknown>
      return assertOk(response, 'Failed to relist product')
    },
    onSuccess: invalidate,
  })
}

export function useOpsBanUser() {
  const invalidate = useOpsInvalidate()
  return useMutation({
    mutationFn: async (payload: { username?: string; uuid?: string; note?: string }) => {
      const response = (await axios.post(Http.ops_user_ban, payload)) as ApiResponse<unknown>
      return assertOk(response, 'Failed to ban user')
    },
    onSuccess: invalidate,
  })
}

export function useOpsUnbanUser() {
  const invalidate = useOpsInvalidate()
  return useMutation({
    mutationFn: async (payload: { username?: string; uuid?: string; note?: string }) => {
      const response = (await axios.post(Http.ops_user_unban, payload)) as ApiResponse<unknown>
      return assertOk(response, 'Failed to unban user')
    },
    onSuccess: invalidate,
  })
}

export function useOpsLatePaymentAction() {
  const invalidate = useOpsInvalidate()
  return useMutation({
    mutationFn: async (payload: {
      order_id: number
      action: 'force_reopen' | 'mark_resolved'
      note?: string
    }) => {
      const response = (await axios.post(Http.ops_late_payment, payload)) as ApiResponse<unknown>
      return assertOk(response, 'Failed to handle late payment')
    },
    onSuccess: invalidate,
  })
}
