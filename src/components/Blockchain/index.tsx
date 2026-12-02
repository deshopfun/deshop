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
      'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-background dark:bg-white/90',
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
          'Something went wrong. Please try again.'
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
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:gap-8">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10">
            <Radius className="h-5 w-5 text-sky-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Blockchain</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Browse recent on-chain orders and network sync status
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-1.5"
          onClick={() => void ordersQuery.refetch()}
          disabled={loading}
        >
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      <div
        role="group"
        aria-label="Select blockchain"
        className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible"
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
                'flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                  : 'border-border bg-card text-muted-foreground hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-300'
              )}
            >
              <BrandMark src={item.icon || '/images/default_image.png'} size={20} />
              <span>{item.name}</span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {blockStats.map((stat) => (
          <Card key={stat.label} className="border-border/60 shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <section className="flex flex-col gap-4 lg:col-span-7 xl:col-span-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10">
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
                <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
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
                    className="cursor-pointer overflow-hidden border-border/60 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <CardContent className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
                      <Avatar className="h-11 w-11 shrink-0">
                        <AvatarImage
                          src={GetAbosolutePathByRelative(item.customer_avatar_url, 'avatar')}
                        />
                        <AvatarFallback className="bg-sky-500/10 text-sky-500">
                          <User className="h-5 w-5" />
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-semibold">
                            {item.customer_username || 'Customer'}
                          </p>
                          <span
                            className={cn(
                              'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-xs font-semibold',
                              status.className
                            )}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {status.label}
                          </span>
                        </div>

                        <p className="mt-0.5 truncate text-sm text-muted-foreground">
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
                              className="inline-flex items-center gap-1 font-mono text-sky-600 hover:underline dark:text-sky-400"
                            >
                              {OmitMiddleString(hash)}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span>Awaiting confirmation</span>
                          )}
                        </div>
                      </div>

                      <ChevronRight className="hidden h-4 w-4 shrink-0 text-muted-foreground/50 sm:block" />
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card">
                <Inbox className="h-7 w-7 text-muted-foreground/50" />
              </div>
              <div>
                <p className="font-semibold text-foreground">No orders found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Recent orders on {selectBlockchain.name} will show up here.
                </p>
              </div>
            </div>
          )}
        </section>

        <aside className="lg:col-span-5 xl:col-span-4">
          <Card className="overflow-hidden border-border/60 shadow-sm lg:sticky lg:top-8">
            <CardContent className="p-0">
              <div className="border-b border-border bg-gradient-to-br from-sky-500/10 to-card px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
                    <BrandMark
                      src={selectBlockchain.icon || '/images/default_image.png'}
                      alt={selectBlockchain.name}
                      size={32}
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">{selectBlockchain.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      Chain ID {selectBlockchain.chainId}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-5 px-5 py-4">
                <div>
                  <p className="mb-1.5 text-xs font-medium text-muted-foreground">About</p>
                  <p className="text-sm leading-relaxed text-foreground/80">{selectBlockchain.desc}</p>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Coins className="h-3.5 w-3.5" />
                    Supported coins
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectBlockchain.coins.map((coin) => (
                      <div
                        key={`${coin.chainId}-${coin.name}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground/80"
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
                      className="inline-flex items-center gap-2 break-all text-sm text-sky-600 hover:underline dark:text-sky-400"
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
                      className="inline-flex items-center gap-2 break-all text-sm text-sky-600 hover:underline dark:text-sky-400"
                    >
                      <ScanSearch className="h-4 w-4 shrink-0" />
                      Explorer
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                    </a>
                  ) : null}
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">RPC endpoints</p>
                  {selectBlockchain.rpc && selectBlockchain.rpc.length > 0 ? (
                    <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl bg-muted/70 p-3">
                      {selectBlockchain.rpc.map((rpc) => (
                        <p key={rpc} className="break-all font-mono text-xs text-foreground/80">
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
