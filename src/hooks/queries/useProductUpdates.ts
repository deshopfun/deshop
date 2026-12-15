import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type ProductUpdateItem = {
  update_id: number
  product_id: number
  product_slug: string
  product_title: string
  product_vendor: string
  product_type: string
  is_promote: string
  title: string
  summary: string
  body_html: string
  source_url: string
  published_at: number
  boost_weight?: number
  boost_ends_at?: number
  boost_kind?: string
}

export function useProductUpdateList(limit = 12, productId?: number) {
  return useQuery({
    queryKey: ['product-updates', productId ?? 'feed', limit] as const,
    staleTime: 30_000,
    queryFn: async () => {
      const params: Record<string, number> = { limit, offset: 0 }
      if (productId) params.product_id = productId
      const response = (await axios.get(Http.product_update_list, {
        params,
      })) as ApiResponse<ProductUpdateItem[]>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load updates'))
      }
      return response.data || []
    },
  })
}

export function useCreateProductUpdate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      product_id: number
      title: string
      summary: string
      body_html?: string
      source_url?: string
    }) => {
      const response = (await axios.post(
        Http.product_update,
        payload
      )) as ApiResponse<ProductUpdateItem>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to create update'))
      }
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['product-updates'] })
    },
  })
}

export function recordOutboundClick(payload: {
  product_id: number
  kind: 'pricing' | 'website' | 'other'
  url: string
  referer?: string
  ref?: string
}) {
  // Lazy import avoids circular deps with pages that also use updates hooks.
  let ref = payload.ref
  if (!ref && typeof window !== 'undefined') {
    try {
      ref = sessionStorage.getItem('deshop_ref') || undefined
    } catch {
      ref = undefined
    }
  }
  return axios
    .post(Http.outbound_click, {
      ...payload,
      ref: ref || undefined,
      referer:
        payload.referer ||
        (typeof window !== 'undefined' ? window.location.href : ''),
    })
    .catch(() => {
      /* fire-and-forget */
    })
}
