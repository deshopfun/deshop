import { useQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { BlockchainOrderType, OrderType } from '@/utils/types'
import { BLOCKCHAINNAMES, CHAINIDS } from '@/packages/constants'

/** High-activity chains for the home activity feed. */
const HOME_ORDER_CHAINS = [
  CHAINIDS.ETHEREUM,
  CHAINIDS.BSC,
  CHAINIDS.SOLANA,
  CHAINIDS.TRON,
  CHAINIDS.BITCOIN,
  CHAINIDS.ARBITRUM_ONE,
  CHAINIDS.BASE,
].filter((id) => BLOCKCHAINNAMES.some((c) => c.chainId === id))

export type RecentOrderItem = OrderType & {
  chain_id: number
  chain_name: string
  sort_time: number
}

function orderSortTime(order: OrderType): number {
  const tx = order.transactions?.[0]
  const blockTs = Number(tx?.blockchain?.block_timestamp || 0)
  if (blockTs > 0) return blockTs < 1e12 ? blockTs * 1000 : blockTs
  const created = Number(order.create_time || order.update_time || 0)
  if (created > 0) return created < 1e12 ? created * 1000 : created
  return 0
}

export const recentOrderKeys = {
  home: (limit: number) => ['orders', 'recent-home', limit] as const,
}

export function useRecentMarketplaceOrders(limit = 8) {
  return useQuery({
    queryKey: recentOrderKeys.home(limit),
    staleTime: 30_000,
    queryFn: async (): Promise<RecentOrderItem[]> => {
      const results = await Promise.all(
        HOME_ORDER_CHAINS.map(async (chainId) => {
          try {
            const response = (await axios.get(Http.blockchainOrder, {
              params: { chain_id: Number(chainId), limit: 6 },
            })) as ApiResponse<BlockchainOrderType>
            if (!response.result || !response.data?.orders?.length) return []
            const chain = BLOCKCHAINNAMES.find((c) => c.chainId === chainId)
            return response.data.orders.map((order) => ({
              ...order,
              chain_id: Number(chainId),
              chain_name: chain?.name || String(chainId),
              sort_time: orderSortTime(order),
            }))
          } catch {
            return []
          }
        })
      )

      const seen = new Set<number>()
      const merged: RecentOrderItem[] = []
      for (const order of results.flat()) {
        if (seen.has(order.order_id)) continue
        seen.add(order.order_id)
        merged.push(order)
      }

      return merged.sort((a, b) => b.sort_time - a.sort_time).slice(0, limit)
    },
  })
}
