import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type CreditPurchase = {
  order_id: number
  order_url: string
  pack_id: string
  credits: number
  price_usd: string
  status: string
  create_time: number
}

export type PromoteDashboard = {
  enabled: boolean
  payment_hint: string
  official_username?: string
  official_uuid?: string
  official_payable?: boolean
  balance: number
  packs: {
    id: string
    credits: number
    price_usd: string
    label: string
    product_id?: number
    slug?: string
    seller_uuid?: string
    option?: string
  }[]
  offers: {
    id: string
    kind: string
    label: string
    description: string
    credits: number
    weight: number
    duration_h: number
  }[]
  active_boosts: {
    product_id: number
    product_type: string
    boost_kind: string
    weight: number
    credits_paid: number
    starts_at: number
    ends_at: number
    title?: string
    slug?: string
  }[]
  ledger: {
    delta: number
    balance_after: number
    reason: string
    ref_type: string
    ref_id: string
    note: string
    create_time: number
  }[]
  pending_buys: CreditPurchase[]
  earn_tips: string[]
  stats?: {
    credits_earned: number
    credits_purchased: number
    credits_spent: number
    active_boosts: number
    ending_soon: number
    lifetime_boosts: number
    lifetime_spend: number
  }
}

export type ReferralDashboard = {
  share_path: string
  total_clicks: number
  total_orders: number
  refs: {
    ref_code: string
    outbound_clicks: number
    attributed_orders: number
  }[]
}

export type StoreCollection = {
  id: number
  title: string
  slug: string
  description: string
  product_ids: number[]
  position: number
}

export type PromoteClickStats = {
  product_id: number
  pricing_clicks: number
  website_clicks: number
  other_clicks: number
  total_clicks: number
}

export type SellerCoupon = {
  coupon_id: number
  code: string
  product_id: number
  product_title?: string
  discount_type: string
  amount: string
  currency?: string
  max_uses: number
  used_count: number
  min_subtotal: string
  starts_at?: number
  ends_at?: number
  note?: string
  create_time: number
}

export type CouponPreview = {
  valid: boolean
  code: string
  discount_type?: string
  amount?: string
  discount_applied?: string
  message?: string
}

export const promoteKeys = {
  dashboard: ['promote', 'dashboard'] as const,
  referral: ['promote', 'referral'] as const,
  collections: ['promote', 'collections'] as const,
  coupons: ['promote', 'coupons'] as const,
  clickStats: (productId: number) => ['promote', 'click-stats', productId] as const,
}

export function usePromoteDashboard(enabled = true) {
  return useQuery({
    queryKey: promoteKeys.dashboard,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.promote_dashboard)) as ApiResponse<PromoteDashboard>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load promote dashboard'))
      }
      return response.data
    },
  })
}

export function useBuyCreditPack() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (pack_id: string) => {
      const response = (await axios.post(Http.promote_credits_buy, {
        pack_id,
      })) as ApiResponse<{ order_id: number | string; order_url?: string }>
      if (!response.result || response.data?.order_id == null) {
        throw new Error(toUserMessage(response.message, 'Purchase failed'))
      }
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: promoteKeys.dashboard })
    },
  })
}

export function useActivateBoost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { offer_id: string; product_id: number }) => {
      const response = (await axios.post(Http.promote_boost_activate, input)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Boost failed'))
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: promoteKeys.dashboard })
    },
  })
}

export function useExtendBoost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (product_id: number) => {
      const response = (await axios.post(Http.promote_boost_extend, {
        product_id,
      })) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Extend failed'))
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: promoteKeys.dashboard })
    },
  })
}

export function useReferralDashboard(enabled = true) {
  return useQuery({
    queryKey: promoteKeys.referral,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.promote_referral)) as ApiResponse<ReferralDashboard>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load referral stats'))
      }
      return response.data
    },
  })
}

export function usePromoteClickStats(productId: number, enabled = true) {
  return useQuery({
    queryKey: promoteKeys.clickStats(productId),
    enabled: enabled && productId > 0,
    queryFn: async () => {
      const response = (await axios.get(Http.promote_stats, {
        params: { product_id: productId },
      })) as ApiResponse<PromoteClickStats>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load outbound stats'))
      }
      return response.data
    },
  })
}

export function useMyStoreCollections(enabled = true) {
  return useQuery({
    queryKey: promoteKeys.collections,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.promote_collection)) as ApiResponse<StoreCollection[]>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load collections'))
      }
      return response.data ?? []
    },
  })
}

export function useUpsertStoreCollection() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      id?: number
      title: string
      slug?: string
      description?: string
      product_ids: number[]
      position?: number
    }) => {
      const response = (await axios.post(Http.promote_collection, input)) as ApiResponse<StoreCollection>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not save collection'))
      }
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: promoteKeys.collections })
    },
  })
}

export function useDeleteStoreCollection() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      const response = (await axios.delete(Http.promote_collection, {
        data: { id },
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not delete collection'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: promoteKeys.collections })
    },
  })
}

export function useMyCoupons(enabled = true) {
  return useQuery({
    queryKey: promoteKeys.coupons,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.promote_coupon)) as ApiResponse<SellerCoupon[]>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load coupons'))
      }
      return response.data ?? []
    },
  })
}

export function useCreateCoupon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      code: string
      product_id?: number
      discount_type: 'fixed' | 'percent'
      amount: string
      max_uses?: number
      min_subtotal?: string
      ends_at?: number
      note?: string
    }) => {
      const response = (await axios.post(Http.promote_coupon, input)) as ApiResponse<SellerCoupon>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not create coupon'))
      }
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: promoteKeys.coupons })
    },
  })
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (coupon_id: number) => {
      const response = (await axios.delete(Http.promote_coupon, {
        data: { coupon_id },
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not delete coupon'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: promoteKeys.coupons })
    },
  })
}

export function usePreviewCoupon() {
  return useMutation({
    mutationFn: async (input: {
      seller_uuid: string
      code: string
      subtotal: string
      product_ids: string
    }) => {
      const response = (await axios.post(
        Http.promote_coupon_preview,
        input
      )) as ApiResponse<CouponPreview>
      if (!response.result || !response.data) {
        throw new Error(toUserMessage(response.message, 'Could not validate coupon'))
      }
      return response.data
    },
  })
}
