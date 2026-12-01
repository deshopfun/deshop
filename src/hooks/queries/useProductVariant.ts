import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { ProductVariantType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export const productVariantKeys = {
  byOption: (productId: number, option: string) =>
    ['product', 'variant', productId, option] as const,
  byProduct: (productId: number) => ['product', 'variant', productId] as const,
  list: (productId: number) => ['product', 'variant-list', productId] as const,
}

export function useProductVariant(productId: number, option: string, enabled = true) {
  return useQuery({
    queryKey: productVariantKeys.byOption(productId, option),
    enabled: enabled && !!productId && !!option,
    queryFn: async () => {
      const response = (await axios.get(Http.product_variant, {
        params: { product_id: productId, option },
      })) as ApiResponse<ProductVariantType>
      if (!response.result) return null
      return response.data
    },
  })
}

export function useProductVariantList(productId: number, enabled = true) {
  return useQuery({
    queryKey: productVariantKeys.list(productId),
    enabled: enabled && !!productId,
    queryFn: async () => {
      const response = (await axios.get(Http.product_variant_list, {
        params: { product_id: productId },
      })) as ApiResponse<ProductVariantType[]>
      if (!response.result) return []
      return response.data ?? []
    },
  })
}

function invalidateVariantCaches(queryClient: ReturnType<typeof useQueryClient>, productId: number) {
  void queryClient.invalidateQueries({ queryKey: productVariantKeys.byProduct(productId) })
  void queryClient.invalidateQueries({ queryKey: productVariantKeys.list(productId) })
  void queryClient.invalidateQueries({
    predicate: (q) =>
      Array.isArray(q.queryKey) &&
      q.queryKey[0] === 'product' &&
      q.queryKey[1] === 'variant' &&
      q.queryKey[2] === productId,
  })
  void queryClient.invalidateQueries({ queryKey: ['products', 'detail'] })
}

export function useSaveProductVariant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const response = (await axios.post(Http.product_variant, payload)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Update failed'))
      return response
    },
    onSuccess: (_data, variables) => {
      const productId = variables.product_id
      if (typeof productId === 'number') {
        invalidateVariantCaches(queryClient, productId)
      }
    },
  })
}

export function useDeleteProductVariant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { product_id: number; option: string }) => {
      const response = (await axios.delete(Http.product_variant, {
        data: payload,
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not delete variant'))
      }
      return response
    },
    onSuccess: (_data, variables) => {
      invalidateVariantCaches(queryClient, variables.product_id)
    },
  })
}
