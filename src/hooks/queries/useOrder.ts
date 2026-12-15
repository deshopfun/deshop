import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import { BLOCKCHAIN, BLOCKCHAINNAMES, CHAINIDS, COINS } from '@/packages/constants'
import { OrderType } from '@/utils/types'
import { queryKeys } from '@/lib/queryClient'
import { useUserPresistStore } from '@/lib'
import type { ApiResponse } from '@/utils/http/types'
import {
  isTerminalStep,
  POLL_INTERVAL_MS,
  REFUNDED_STATUSES,
  VOIDED_STATUSES,
} from '@/utils/paymentStatus'
import { paymentStepFromTransactions } from '@/utils/paymentTx'
import { toUserMessage } from '@/utils/http/toUserMessage'

export {
  CONFIRMING_TX_STATUS,
  FAILED_STEP,
  FAILED_TX_STATUSES,
  isTerminalStep,
  PENDING_TX_STATUS,
  POLL_INTERVAL_MS,
  REFUNDED_STATUSES,
  statusToStep,
  SUCCESS_TX_STATUS,
  VOIDED_STATUSES,
} from '@/utils/paymentStatus'

export type SweepStatusInfo = {
  openSweepBlock: boolean
  sweepMainnet: boolean
  enabledChainIds: number[]
  enabled: boolean
  message: string
}

export type OrderPaymentData = {
  order: OrderType
  blockchains: BLOCKCHAIN[]
  /** Chains the seller supports but monitoring is currently off. */
  unmonitoredBlockchains: BLOCKCHAIN[]
  orderClosed: boolean
  activeStep: number
  sweep: SweepStatusInfo | null
}

async function fetchSweepStatus(): Promise<SweepStatusInfo | null> {
  try {
    const response = (await axios.get(Http.sweep_status)) as ApiResponse<any>
    if (!response.result || !response.data) return null
    const data = response.data
    return {
      openSweepBlock: Boolean(data.open_sweep_block ?? data.openSweepBlock),
      sweepMainnet: Boolean(data.sweep_mainnet ?? data.sweepMainnet),
      enabledChainIds: Array.isArray(data.enabled_chain_ids)
        ? data.enabled_chain_ids.map((id: any) => Number(id)).filter((id: number) => id > 0)
        : Array.isArray(data.enabledChainIds)
          ? data.enabledChainIds.map((id: any) => Number(id)).filter((id: number) => id > 0)
          : [],
      enabled: Boolean(data.enabled),
      message: String(data.message || ''),
    }
  } catch {
    return null
  }
}

export async function fetchOrderPayment(orderId: string): Promise<OrderPaymentData> {
  const [response, sweep] = await Promise.all([
    axios.get(Http.order_by_id, {
      params: { order_id: Number(orderId) },
    }) as Promise<ApiResponse<OrderType>>,
    fetchSweepStatus(),
  ])

  if (!response.result) {
    throw new Error(toUserMessage(response.message, 'Failed to load order'))
  }

  const enabledSet = new Set(sweep?.enabledChainIds ?? [])
  const monitored: BLOCKCHAIN[] = []
  const unmonitored: BLOCKCHAIN[] = []
  const lightningEnabled = response.data.lightning_enabled === 'true'

  for (const chain of BLOCKCHAINNAMES) {
    const wallet = response.data.wallets?.find((w) => w.chain_id === chain.chainId)
    const hasReceive =
      !!wallet?.address ||
      (wallet?.addresses?.some((a) => !!a.address) ?? false)
    if (!wallet || !hasReceive) continue
    const disabled = new Set((wallet.disable_coin || '').split(',').filter(Boolean))
    const coins = chain.coins.filter(
      (coin) => coin.name !== COINS.BTC_LN && !disabled.has(coin.name)
    )
    if (coins.length === 0) continue
    const entry = { ...chain, coins }
    if (sweep?.openSweepBlock && enabledSet.has(chain.chainId)) {
      monitored.push(entry)
    } else {
      unmonitored.push(entry)
    }
  }

  if (lightningEnabled) {
    const btcChain = BLOCKCHAINNAMES.find((c) => c.chainId === CHAINIDS.BITCOIN)
    monitored.unshift({
      name: 'Bitcoin Lightning' as BLOCKCHAIN['name'],
      desc: 'Instant BTC payments over the Lightning Network (BOLT11 invoice).',
      chainId: CHAINIDS.BITCOIN,
      explorerUrl: btcChain?.explorerUrl || '',
      websiteUrl: 'https://lightning.network',
      coins: [
        {
          chainId: CHAINIDS.BITCOIN,
          name: COINS.BTC_LN,
          isMainCoin: true,
          symbol: COINS.BTC_LN,
          decimals: 8,
          displayDecimals: 8,
          icon: require('@/assets/coin/btc_ln.svg'),
        },
      ],
      rpc: [],
      icon: btcChain?.icon || require('@/assets/coin/btc_ln.svg'),
    })
  }

  const closed =
    VOIDED_STATUSES.includes(response.data.financial_status) ||
    REFUNDED_STATUSES.includes(response.data.financial_status)

  let activeStep = 0
  if (!closed) {
    activeStep = paymentStepFromTransactions(response.data.transactions)
  }

  return {
    order: response.data,
    blockchains: monitored,
    unmonitoredBlockchains: unmonitored,
    orderClosed: closed,
    activeStep,
    sweep,
  }
}

function useOrderViewerKey() {
  const isLogin = useUserPresistStore((s) => s.isLogin)
  const uuid = useUserPresistStore((s) => s.uuid)
  return isLogin && uuid ? uuid : 'guest'
}

export function useOrderPayment(orderId: string, enabled = true) {
  const viewerKey = useOrderViewerKey()
  return useQuery({
    queryKey: [...queryKeys.order.detail(orderId), viewerKey] as const,
    queryFn: () => fetchOrderPayment(orderId),
    enabled: enabled && !!orderId,
    refetchInterval: (query) => {
      const step = query.state.data?.activeStep
      if (step === undefined) return POLL_INTERVAL_MS
      return isTerminalStep(step) || query.state.data?.orderClosed ? false : POLL_INTERVAL_MS
    },
  })
}

export function useOrderById(orderId: string, enabled = true) {
  const viewerKey = useOrderViewerKey()
  return useQuery({
    queryKey: [...queryKeys.order.detail(orderId), viewerKey, 'plain'] as const,
    enabled: enabled && !!orderId,
    queryFn: async () => {
      const response = (await axios.get(Http.order_by_id, {
        params: { order_id: Number(orderId) },
      })) as ApiResponse<OrderType>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load order'))
      return response.data
    },
  })
}

export function useSelectPaymentMethod(orderId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { order_id: number; chain_id: number; coin: string }) => {
      const res = (await axios.post(Http.transaction, payload)) as ApiResponse<unknown>
      if (!res.result) throw new Error(toUserMessage(res.message, 'Failed to select payment method'))
      return res
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.order.detail(orderId) })
    },
  })
}

export function usePastePaymentTxId(orderId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { order_id: number; txid: string }) => {
      const res = (await axios.post(Http.transaction_paste_tx_id, payload)) as ApiResponse<unknown>
      if (!res.result) throw new Error(toUserMessage(res.message, 'Failed to submit transaction'))
      return res
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.order.detail(orderId) })
    },
  })
}

export function useRefreshLightningInvoice(orderId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { order_id: number }) => {
      const res = (await axios.post(Http.lightning_refresh, payload)) as ApiResponse<unknown>
      if (!res.result) {
        throw new Error(toUserMessage(res.message, 'Failed to refresh lightning invoice'))
      }
      return res
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.order.detail(orderId) })
    },
  })
}

export type CreateOrderPayload = {
  seller_uuid: string
  items: { product_id: number; slug: string; option: string; quantity: number }[]
  landing_site: string
  referral_code?: string
  coupon_code?: string
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: async (payload: CreateOrderPayload) => {
      const response = (await axios.post(Http.order, payload)) as ApiResponse<{
        order_id: number | string
      }>
      if (!response.result || !response.data?.order_id) {
        throw new Error(
          toUserMessage(response.message, "Couldn't place your order. Please try again.")
        )
      }
      return response.data
    },
  })
}
