import { useQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { RATE_ASSET_IDS } from '@/packages/constants/rates'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type CryptoQuoteRow = {
  id: string
  price: number
  change24h: number
  marketCap: number
  vol24h: number
  lastUpdatedAt: number
}

export type CryptoRatesPayload = {
  currency: string
  updatedAt: number
  rows: CryptoQuoteRow[]
  raw: Record<string, Record<string, number>>
}

function asNumber(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : 0
}

export function useCryptoRates(currency: string, enabled = true) {
  const vs = String(currency || 'USD').trim().toLowerCase() || 'usd'

  return useQuery({
    queryKey: ['crypto-rates', vs],
    enabled: enabled && !!vs,
    refetchInterval: 60_000,
    queryFn: async (): Promise<CryptoRatesPayload> => {
      const response = (await axios.get(Http.crypto_price, {
        params: {
          format: 'gecko',
          currency: vs,
          ids: RATE_ASSET_IDS,
        },
      })) as ApiResponse<Record<string, any>>

      if (!response.result || !response.data) {
        throw new Error(toUserMessage(response.message, 'Failed to load exchange rates'))
      }

      const data = response.data
      const updatedAt = asNumber(data.updated_at)
      const rows: CryptoQuoteRow[] = []
      const raw: Record<string, Record<string, number>> = {}

      for (const [id, value] of Object.entries(data)) {
        if (id === 'updated_at' || id === 'source' || !value || typeof value !== 'object') continue
        const obj = value as Record<string, unknown>
        const price = asNumber(obj[vs])
        const change24h = asNumber(obj[`${vs}_24h_change`])
        const marketCap = asNumber(obj[`${vs}_market_cap`])
        const vol24h = asNumber(obj[`${vs}_24h_vol`])
        const lastUpdatedAt = asNumber(obj.last_updated_at)
        raw[id] = {
          [vs]: price,
          [`${vs}_24h_change`]: change24h,
          [`${vs}_market_cap`]: marketCap,
          [`${vs}_24h_vol`]: vol24h,
          last_updated_at: lastUpdatedAt,
        }
        rows.push({
          id,
          price,
          change24h,
          marketCap,
          vol24h,
          lastUpdatedAt,
        })
      }

      rows.sort((a, b) => b.marketCap - a.marketCap || a.id.localeCompare(b.id))

      return { currency: vs, updatedAt, rows, raw }
    },
  })
}
