import { http, fallback, type Transport } from 'viem'
import {
  mainnet,
  bsc,
  arbitrum,
  arbitrumNova,
  avalanche,
  polygon,
  base,
  optimism,
} from '@reown/appkit/networks'
import type { CustomRpcUrlMap } from '@reown/appkit-common'
import { BLOCKCHAINNAMES, CHAINIDS } from '@/packages/constants'

/** Prefer project blockchain RPCs over Reown's rpc.walletconnect.org proxy. */
function rpcUrlsForChainId(chainId: number): string[] {
  const match = BLOCKCHAINNAMES.find((c) => Number(c.chainId) === chainId)
  return (match?.rpc ?? []).map((u) => String(u).trim()).filter(Boolean)
}

const EVM_NETWORKS = [
  mainnet,
  bsc,
  arbitrum,
  arbitrumNova,
  avalanche,
  polygon,
  base,
  optimism,
] as const

const FALLBACK_RPC: Partial<Record<number, string[]>> = {
  [CHAINIDS.ETHEREUM]: ['https://ethereum-rpc.publicnode.com', 'https://cloudflare-eth.com'],
  [CHAINIDS.BSC]: ['https://bsc-dataseed.binance.org'],
  [CHAINIDS.ARBITRUM_ONE]: ['https://arb1.arbitrum.io/rpc'],
  [CHAINIDS.ARBITRUM_NOVA]: ['https://nova.arbitrum.io/rpc'],
  [CHAINIDS.AVALANCHE]: ['https://avalanche-c-chain-rpc.publicnode.com'],
  [CHAINIDS.POLYGON]: ['https://polygon-bor-rpc.publicnode.com'],
  [CHAINIDS.BASE]: ['https://mainnet.base.org'],
  [CHAINIDS.OPTIMISM]: ['https://mainnet.optimism.io'],
}

function urlsFor(chainId: number): string[] {
  const fromConfig = rpcUrlsForChainId(chainId)
  if (fromConfig.length > 0) return fromConfig
  return FALLBACK_RPC[chainId] ?? []
}

function transportFor(urls: string[]): Transport {
  if (urls.length === 0) return http()
  if (urls.length === 1) return http(urls[0])
  return fallback(urls.map((url) => http(url)))
}

/** wagmi transports — used by getBalance / eth_call etc. */
export const wagmiTransports: Record<number, Transport> = Object.fromEntries(
  EVM_NETWORKS.map((network) => {
    const id = Number(network.id)
    return [id, transportFor(urlsFor(id))]
  })
)

/** AppKit customRpcUrls (CAIP keys) — keep in sync with transports. */
export const appKitCustomRpcUrls: CustomRpcUrlMap = Object.fromEntries(
  EVM_NETWORKS.flatMap((network) => {
    const id = Number(network.id)
    const urls = urlsFor(id)
    if (urls.length === 0) return []
    return [[`eip155:${id}`, urls.map((url) => ({ url }))]]
  })
)
