import { useQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { ProductType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export function useProductCompare(productType = 'Payments', limit = 12) {
  return useQuery({
    queryKey: ['products', 'compare', productType, limit] as const,
    staleTime: 60_000,
    queryFn: async () => {
      const response = (await axios.get(Http.product_compare, {
        params: { product_type: productType, limit },
      })) as ApiResponse<ProductType[]>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load compare data'))
      }
      return response.data || []
    },
  })
}
