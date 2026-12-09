import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { RatingType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type ProductRatingList = {
  items: RatingType[]
  total: number
  average: string
  histogram: number[]
  page: number
  page_size: number
}

export const productRatingKeys = {
  byProduct: (productId: number, sortBy: string, ratingNumber: number, page: number, pageSize: number) =>
    ['product', 'ratings', productId, sortBy, ratingNumber, page, pageSize] as const,
  root: ['product', 'ratings'] as const,
}

function invalidateAfterRatingChange(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: productRatingKeys.root })
  void queryClient.invalidateQueries({ queryKey: ['products', 'detail'] })
  void queryClient.invalidateQueries({ queryKey: ['orders'] })
}

export function useProductRatings(
  productId: number,
  sortBy: string,
  ratingFilter: string,
  enabled = true,
  page = 1,
  pageSize = 20
) {
  const parsed = parseInt(ratingFilter, 10)
  const ratingNumber = Number.isFinite(parsed) && parsed >= 1 && parsed <= 5 ? parsed : 0
  return useQuery({
    queryKey: productRatingKeys.byProduct(productId, sortBy, ratingNumber, page, pageSize),
    enabled: enabled && !!productId,
    queryFn: async (): Promise<ProductRatingList> => {
      const response = (await axios.get(Http.product_rating_by_id, {
        params: {
          product_id: productId,
          sort_by: sortBy || undefined,
          rating_number: ratingNumber || undefined,
          page,
          page_size: pageSize,
        },
      })) as ApiResponse<ProductRatingList | RatingType[]>

      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load ratings'))
      }

      // Backward-compatible: older servers returned a bare array.
      const data = response.data
      if (Array.isArray(data)) {
        return {
          items: data,
          total: data.length,
          average: '0.0',
          histogram: [0, 0, 0, 0, 0],
          page: 1,
          page_size: data.length || pageSize,
        }
      }

      return {
        items: data?.items || [],
        total: Number(data?.total || 0),
        average: data?.average || '0.0',
        histogram: Array.isArray(data?.histogram) ? data.histogram : [0, 0, 0, 0, 0],
        page: Number(data?.page || page),
        page_size: Number(data?.page_size || pageSize),
      }
    },
  })
}

export function useSubmitProductRating() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      order_id: number
      ratings: Array<{
        option: string
        rating_number: number
        rating_body: string
        rating_image?: string
      }>
    }) => {
      const response = (await axios.post(Http.product_rating, payload)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to post rating'))
      return response
    },
    onSuccess: () => invalidateAfterRatingChange(queryClient),
  })
}

export function useUpdateProductRating() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      rating_id: number
      rating_number?: number
      rating_body?: string
      rating_image?: string
      clear_image?: boolean
      soft_delete?: boolean
    }) => {
      const response = (await axios.put(Http.product_rating, payload)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to update rating'))
      return response
    },
    onSuccess: () => invalidateAfterRatingChange(queryClient),
  })
}
