import { useQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type HomeStat = {
  product_number: number
  order_number: number
  trading_volume: string
  currency: string
  transaction_number: number
  variant_number: number
}

export const homeStatKeys = {
  all: ['home', 'stat'] as const,
}

export function useHomeStat(enabled = true) {
  return useQuery({
    queryKey: homeStatKeys.all,
    enabled,
    staleTime: 60_000,
    queryFn: async () => {
      const response = (await axios.get(Http.home_stat)) as ApiResponse<HomeStat>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load marketplace stats'))
      }
      return response.data
    },
  })
}
