import { useSnackPresistStore } from '@/lib'
import Image from 'next/image'
import { BLOCKCHAIN, BLOCKCHAINNAMES, CURRENCYS } from '@/packages/constants'
import { useEffect, useMemo, useState } from 'react'
import { OmitMiddleString } from '@/utils/strings'
import { GetBlockchainTxUrlByChainIds } from '@/utils/web3'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  ExternalLink,
  ChevronRight,
  Radius,
  RefreshCw,
  Globe,
  ScanSearch,
  Coins,
  Inbox,
  User,
  Boxes,
} from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { useBlockchainOrders } from '@/hooks/queries/useBlockchain'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { navigateTo } from '@/utils/navigate'
import { useRouter } from 'next/router'
import { cn } from '@/lib/utils'
import { getTransactionStatus } from '@/utils/transactionStatus'

const formatBlock = (value?: string | number) => {
  const n = Number(value ?? 0)
  if (!Number.isFinite(n) || n <= 0) return '—'
  return n.toLocaleString()
}

/** Fixed square frame so chain/coin SVGs with different viewBoxes render at the same size. */
const BrandMark = ({
  src,
  alt = '',
  size,
  className,
}: {
  src: string
  alt?: string
  size: number
  className?: string
}) => (
  <span
    className={cn(
      'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white',
      className
    )}
    style={{ width: size, height: size }}
  >
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="object-contain p-[12%]"
      style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }}
    />
  </span>
)

const Blockchain = () => {
  const router = useRouter()
  const [selectBlockchain, setSelectBlockchain] = useState<BLOCKCHAIN>(BLOCKCHAINNAMES[0])
  const ordersQuery = useBlockchainOrders(selectBlockchain.chainId)
  const blockchainOrder = ordersQuery.data
  const loading = ordersQuery.isLoading || ordersQuery.isFetching
  const orders = blockchainOrder?.orders ?? []

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (ordersQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (ordersQuery.error as Error)?.message ||
          'The network error occurred. Please try again later.'
      )
      setSnackOpen(true)
    }
  }, [ordersQuery.isError, ordersQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  const blockStats = useMemo(
    () => [
      { label: 'Latest Block', value: formatBlock(blockchainOrder?.latest_block) },
      { label: 'Cache Block', value: formatBlock(blockchainOrder?.cache_block) },
      { label: 'Sweep Block', value: formatBlock(blockchainOrder?.sweep_block) },
    ],
    [blockchainOrder]
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col gap-6 sm:gap-8">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-sky-50 flex items-center justify-center shrink-0">
            <Radius className="h-5 w-5 text-sky-500" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Blockchain</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Browse recent on-chain orders and network sync status
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 shrink-0"
          onClick={() => void ordersQuery.refetch()}
          disabled={loading}
        >
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      {/* Chain selector — horizontal scroll on mobile */}
      <div
        role="group"
        aria-label="Select blockchain"
        className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible"
      >
        {BLOCKCHAINNAMES.map((item) => {
          const active = item.chainId === selectBlockchain.chainId
          return (
            <button
              key={item.chainId}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectBlockchain(item)}
              className={cn(
                'shrink-0 flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-sky-300 hover:text-sky-600'
              )}
            >
              <BrandMark src={item.icon || '/images/default_image.png'} size={20} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </div>

      {/* Sync status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {blockStats.map((stat) => (
          <Card key={stat.label} className="border-0 shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Latest orders */}
        <section className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
              <Boxes className="h-4 w-4 text-sky-500" />
            </div>
            <div>
              <h2 className="font-semibold">Latest Orders</h2>
              <p className="text-xs text-muted-foreground">
                {orders.length} order{orders.length !== 1 ? 's' : ''} on {selectBlockchain.name}
              </p>
            </div>
          </div>

          {loading && orders.length === 0 ? (
            <div className="flex flex-col gap-3" aria-busy>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 rounded-xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : orders.length > 0 ? (
            <div className="flex flex-col gap-3">
              {orders.map((item) => {
                const tx = item.transactions?.[0]
                const status = getTransactionStatus(tx?.transaction_status ?? '')
                const StatusIcon = status.icon
                const symbol = CURRENCYS.find((c) => c.name === item.currency)?.code ?? ''
                const hash = tx?.blockchain?.hash ? String(tx.blockchain.hash) : ''

                return (
                  <Card
                    key={item.order_id}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigateTo(router, item.order_status_url)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        navigateTo(router, item.order_status_url)
                      }
                    }}
                    className="border-0 shadow-sm overflow-hidden cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <CardContent className="p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
                      <Avatar className="h-11 w-11 shrink-0">
                        <AvatarImage
                          src={GetAbosolutePathByRelative(item.customer_avatar_url, 'avatar')}
                        />
                        <AvatarFallback className="bg-sky-50 text-sky-500">
                          <User className="h-5 w-5" />
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold truncate">
                            {item.customer_username || 'Customer'}
                          </p>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border shrink-0',
                              status.className
                            )}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {status.label}
                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground mt-0.5 truncate">
                          {tx?.blockchain?.token ? `${tx.blockchain.token} · ` : ''}
                          {symbol}
                          {item.total_price} {item.currency}
                        </p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                          {tx?.blockchain?.rate ? (
                            <span className="tabular-nums">
                              1 {tx.blockchain.token} = {tx.blockchain.rate} {item.currency}
                            </span>
                          ) : null}
                          {hash ? (
                            <a
                              href={GetBlockchainTxUrlByChainIds(selectBlockchain.chainId, hash)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 font-mono text-sky-600 hover:underline"
                            >
                              {OmitMiddleString(hash)}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span>Awaiting confirmation</span>
                          )}
                        </div>
                      </div>

                      <ChevronRight className="hidden sm:block h-4 w-4 shrink-0 text-gray-300" />
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/60">
              <div className="h-14 w-14 rounded-full bg-white border flex items-center justify-center">
                <Inbox className="h-7 w-7 text-gray-300" />
              </div>
              <div>
                <p className="font-semibold text-gray-700">No orders found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Recent orders on {selectBlockchain.name} will show up here.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Chain details */}
        <aside className="lg:col-span-5 xl:col-span-4">
          <Card className="border-0 shadow-sm overflow-hidden lg:sticky lg:top-8">
            <CardContent className="p-0">
              <div className="px-5 py-4 border-b bg-gradient-to-br from-sky-50 to-white">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-white border shadow-sm flex items-center justify-center">
                    <BrandMark
                      src={selectBlockchain.icon || '/images/default_image.png'}
                      alt={selectBlockchain.name}
                      size={32}
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-semibold truncate">{selectBlockchain.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      Chain ID {selectBlockchain.chainId}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 flex flex-col gap-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1.5">About</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{selectBlockchain.desc}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                    <Coins className="h-3.5 w-3.5" />
                    Supported coins
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectBlockchain.coins.map((coin) => (
                      <div
                        key={`${coin.chainId}-${coin.name}`}
                        className="inline-flex items-center gap-1.5 rounded-full border bg-white px-2.5 py-1 text-xs font-medium text-gray-700"
                        title={coin.name}
                      >
                        <BrandMark src={coin.icon} alt={coin.name} size={16} />
                        {coin.name}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {selectBlockchain.websiteUrl ? (
                    <a
                      href={selectBlockchain.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-sky-600 hover:underline break-all"
                    >
                      <Globe className="h-4 w-4 shrink-0" />
                      Website
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                    </a>
                  ) : null}
                  {selectBlockchain.explorerUrl ? (
                    <a
                      href={selectBlockchain.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-sky-600 hover:underline break-all"
                    >
                      <ScanSearch className="h-4 w-4 shrink-0" />
                      Explorer
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                    </a>
                  ) : null}
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">RPC endpoints</p>
                  {selectBlockchain.rpc && selectBlockchain.rpc.length > 0 ? (
                    <div className="rounded-xl bg-muted/70 p-3 space-y-1.5 max-h-40 overflow-y-auto">
                      {selectBlockchain.rpc.map((rpc) => (
                        <p key={rpc} className="text-xs font-mono text-gray-700 break-all">
                          {rpc}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">None configured</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

export default Blockchain
