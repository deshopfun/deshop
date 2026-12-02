import { useQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type CryptoPriceMeta = {
  source: string
  updated_at: number
}

const PROVIDER_LABELS: Record<string, string> = {
  coingecko: 'CoinGecko',
  binance: 'Binance',
  coincap: 'CoinCap',
}

export function formatPriceProvider(source?: string) {
  const key = String(source || '').trim().toLowerCase()
  if (!key) return 'Unavailable'
  return PROVIDER_LABELS[key] || source
}

export function useCryptoPriceMeta(enabled = true) {
  return useQuery({
    queryKey: ['crypto-price-meta'],
    enabled,
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
    queryFn: async (): Promise<CryptoPriceMeta> => {
      const response = (await axios.get(Http.crypto_price, {
        params: { format: 'meta' },
      })) as ApiResponse<CryptoPriceMeta>
      if (!response.result || !response.data) {
        throw new Error(toUserMessage(response.message, 'Failed to load rate provider'))
      }
      return {
        source: String(response.data.source || ''),
        updated_at: Number(response.data.updated_at || 0),
      }
    },
  })
}
