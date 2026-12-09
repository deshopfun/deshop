import { useMutation } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export function useConfirmOrder() {
  return useMutation({
    mutationFn: async (payload: { order_id: number; confirm_number: string }) => {
      const response = (await axios.put(Http.order_confirm, payload)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Confirmation failed'))
      return response
    },
  })
}

export function useConfirmPayment() {
  return useMutation({
    mutationFn: async (payload: {
      order_id: number
      confirm_payment_id: number
      confirm_number: string
    }) => {
      const response = (await axios.put(Http.order_confirm_payment, payload)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Confirmation failed'))
      return response
    },
  })
}

export function useConfirmShipping() {
  return useMutation({
    mutationFn: async (payload: { order_id: number; confirm_number: string }) => {
      const response = (await axios.put(
        Http.order_confirm_shipping,
        payload
      )) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Confirmation failed'))
      return response
    },
  })
}

export function useDeliverOrder() {
  return useMutation({
    mutationFn: async (payload: {
      order_id: number
      delivery_note: string
      delivery_url?: string
    }) => {
      const response = (await axios.put(Http.order_deliver, payload)) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to submit delivery'))
      }
      return response
    },
  })
}

export function useConfirmReceipt() {
  return useMutation({
    mutationFn: async (payload: { order_id: number }) => {
      const response = (await axios.put(Http.order_confirm_receipt, payload)) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not confirm receipt'))
      }
      return response
    },
  })
}

export function useRequestRefund() {
  return useMutation({
    mutationFn: async (payload: { order_id: number; reason_type?: string; reason: string }) => {
      const response = (await axios.put(Http.order_request_refund, payload)) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Refund request failed'))
      }
      return response
    },
  })
}

export function useConfirmRefund() {
  return useMutation({
    mutationFn: async (payload: { order_id: number; tx_hash?: string; note?: string }) => {
      const response = (await axios.put(Http.order_confirm_refund, payload)) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not confirm refund'))
      }
      return response
    },
  })
}

export function useDeclineRefund() {
  return useMutation({
    mutationFn: async (payload: { order_id: number; note: string }) => {
      const response = (await axios.put(Http.order_decline_refund, payload)) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not decline refund'))
      }
      return response
    },
  })
}

export function useDeleteOrder() {
  return useMutation({
    mutationFn: async (payload: { order_id: number }) => {
      const response = (await axios.delete(Http.order_delete, {
        data: payload,
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not delete order'))
      }
      return response
    },
  })
}
