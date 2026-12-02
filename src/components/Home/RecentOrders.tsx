import Link from 'next/link'
import { ArrowRight, Activity, Loader2, Radio } from 'lucide-react'
import { useRecentMarketplaceOrders } from '@/hooks/queries/useRecentOrders'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { CURRENCYS } from '@/packages/constants/currency'
import { navigateTo } from '@/utils/navigate'
import { useRouter } from 'next/router'
import { cn } from '@/lib/utils'

function relativeTime(ms: number): string {
  if (!ms) return ''
  const diff = Date.now() - ms
  const sec = Math.round(diff / 1000)
  if (sec < 60) return 'just now'
  const min = Math.round(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.round(hr / 24)
  if (day < 7) return `${day}d ago`
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const RecentOrders = () => {
  const router = useRouter()
  const ordersQuery = useRecentMarketplaceOrders(8)
  const orders = ordersQuery.data ?? []

  return (
    <section className="flex h-full flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
            <Radio className="h-3.5 w-3.5" />
            Live activity
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Latest orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Recent wallet-to-wallet checkouts across supported chains.
          </p>
        </div>
        <Link
          href="/blockchain"
          className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline dark:text-sky-400"
        >
          Blockchain
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex min-h-[280px] flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <p className="text-xs font-medium text-muted-foreground">
            Settled payments · refreshed live
          </p>
        </div>

        {ordersQuery.isLoading ? (
          <div className="flex flex-1 items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <Activity className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm font-medium text-foreground">No recent orders yet</p>
            <p className="text-xs text-muted-foreground">
              Completed on-chain checkouts will show up here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((order, index) => {
              const symbol = CURRENCYS.find((c) => c.name === order.currency)?.code ?? ''
              const token = order.transactions?.[0]?.blockchain?.token
              const avatar = GetAbosolutePathByRelative(order.customer_avatar_url, 'avatar')

              return (
                <li key={`${order.order_id}-${order.chain_id}`}>
                  <button
                    type="button"
                    onClick={() => navigateTo(router, order.order_status_url)}
                    className={cn(
                      'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50',
                      index === 0 && 'bg-emerald-500/[0.03]'
                    )}
                  >
                    <Avatar className="h-9 w-9 shrink-0 border border-border">
                      <AvatarImage src={avatar} alt="" />
                      <AvatarFallback className="bg-sky-500/10 text-xs font-semibold text-sky-600">
                        {(order.customer_username || '?').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-foreground">
                        <span className="font-semibold">
                          {order.customer_username || 'Buyer'}
                        </span>{' '}
                        <span className="text-muted-foreground">bought from</span>{' '}
                        <span className="font-medium">{order.username || 'seller'}</span>
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {order.chain_name}
                        {token ? ` · ${token}` : ''}
                        {order.sort_time ? ` · ${relativeTime(order.sort_time)}` : ''}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold tabular-nums text-foreground">
                        {symbol}
                        {order.total_price}
                      </p>
                      <p className="text-[10px] font-medium uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                        Paid
                      </p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

export default RecentOrders
