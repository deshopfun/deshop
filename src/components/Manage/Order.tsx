import { useRouter } from 'next/router'
import { navigateTo } from '@/utils/navigate'
import BlockchainDialog from '@/components/Dialog/BlockchainDialog'
import ConfirmOrderDialog from '@/components/Dialog/ConfirmOrderDialog'
import ConfirmPaymentDialog from '@/components/Dialog/ConfirmPaymentDialog'
import ConfirmRefundDialog from '@/components/Dialog/ConfirmRefundDialog'
import DeliverOrderDialog from '@/components/Dialog/DeliverOrderDialog'
import DeleteOrderDialog from '@/components/Dialog/DeleteOrderDialog'
import OrderDetailsDialog from '@/components/Dialog/OrderDetailsDialog'
import OrderRatingDialog from '@/components/Dialog/OrderRatingDialog'
import PostOrderRateDialog from '@/components/Dialog/PostOrderRateDialog'
import RequestRefundDialog from '@/components/Dialog/RequestRefundDialog'
import PaymentCountdown from '@/components/Payment/PaymentCountdown'
import { useCartPresistStore, useSnackPresistStore } from '@/lib'
import { useEffect, useMemo, useState } from 'react'
import { OrderStatusText } from '@/utils/strings'
import { OrderType, TransactionType } from '@/utils/types'
import { manageKeys, useManageOrders } from '@/hooks/queries/useManage'
import { useQueryClient } from '@tanstack/react-query'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import {
  ShoppingBag,
  Store,
  PackageCheck,
  ChevronRight,
  Link2,
  CreditCard,
  FileText,
  Star,
  RotateCcw,
  Trash2,
  ShoppingCart,
  CheckCircle2,
  Search,
  Clock3,
  Hash,
  Coins,
  ExternalLink,
} from 'lucide-react'
import { useConfirmReceipt } from '@/hooks/queries/useOrderActions'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import OrderStepper from './OrderStepper'
import {
  isPartialRefundStatus,
  REFUNDED_STATUSES,
  VOIDED_STATUSES,
} from '@/utils/paymentStatus'
import { deriveOrderProgress } from '@/utils/orderProgress'
import OrderCancelledBanner from '@/components/Order/OrderCancelledBanner'
import { listDetectedPaymentTxs, pickPaymentTransaction } from '@/utils/paymentTx'
import { OmitMiddleString } from '@/utils/strings'
import { getPaymentExpireAt } from '@/utils/paymentExpire'
import { goProtected } from '@/utils/authRoute'

type OrderFilter = 'all' | 'pay' | 'ship' | 'done' | 'closed'

function formatOrderTime(ms?: number) {
  if (!ms) return '—'
  return new Date(Number(ms)).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function classifyOrder(item: OrderType): Exclude<OrderFilter, 'all'> {
  if (VOIDED_STATUSES.includes(item.financial_status) || REFUNDED_STATUSES.includes(item.financial_status)) {
    return 'closed'
  }
  const progress = deriveOrderProgress(item)
  if (!progress.paymentDone) return 'pay'
  if (!progress.receiptDone || !progress.orderDone) return 'ship'
  return 'done'
}

function statusBadge(item: OrderType, alignment: 'buy' | 'sell') {
  const kind = classifyOrder(item)
  const progress = deriveOrderProgress(item)
  const label = OrderStatusText(
    alignment,
    item.financial_status,
    progress.paymentDone,
    progress.receiptDone,
    progress.orderDone,
    item.cancel_reason_type
  )
  const styles: Record<Exclude<OrderFilter, 'all'>, string> = {
    pay: 'border-amber-500/25 bg-amber-500/10 text-amber-700',
    ship: 'border-sky-500/25 bg-sky-500/10 text-sky-700',
    done: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700',
    closed: 'border-border bg-muted text-muted-foreground',
  }
  return { label, className: styles[kind] }
}

const ManageOrder = () => {
  const router = useRouter()
  const [alignment, setAlignment] = useState<'buy' | 'sell'>('buy')
  const [filter, setFilter] = useState<OrderFilter>('all')
  const [query, setQuery] = useState('')
  const [currentOrder, setCurrentOrder] = useState<OrderType>()
  const queryClient = useQueryClient()
  const ordersQuery = useManageOrders(alignment)
  const orders = ordersQuery.data ?? []
  const loading = ordersQuery.isLoading

  const [openBlockchainDialog, setOpenBlockchainDialog] = useState(false)
  const [openConfirmPaymentDialog, setOpenConfirmPaymentDialog] = useState(false)
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false)
  const [openOrderDetailsDialog, setOpenOrderDetailsDialog] = useState(false)
  const [openPostOrderRateDialog, setPostOpenOrderRateDialog] = useState(false)
  const [openOrderRatingDialog, setOpenOrderRatingDialog] = useState(false)
  const [openRequestRefundDialog, setOpenRequestRefundDialog] = useState(false)
  const [openConfirmRefundDialog, setOpenConfirmRefundDialog] = useState(false)
  const [openDeliverDialog, setOpenDeliverDialog] = useState(false)
  const confirmReceipt = useConfirmReceipt()
  const [openDeleteOrderDialog, setOpenDeleteOrderDialog] = useState(false)

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )
  const addToCart = useCartPresistStore((s) => s.addToCart)

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const showSuccess = (msg: string) => {
    setSnackSeverity('success')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const goToPay = (order: OrderType) => {
    if (order.payment_confirmed === 'true') {
      showError('This order is already paid')
      return
    }
    if (
      VOIDED_STATUSES.includes(order.financial_status) ||
      REFUNDED_STATUSES.includes(order.financial_status)
    ) {
      showError('This order is closed and cannot be paid')
      return
    }
    const expireAt = getPaymentExpireAt(order)
    if (expireAt > 0 && Date.now() >= expireAt) {
      showError('Payment window expired. Buy again to place a new order.')
      return
    }
    void router.push(`/payment/${order.order_id}`)
  }

  const buyAgain = (order: OrderType) => {
    const items = order.items ?? []
    if (!order.user_uuid) {
      showError('Seller is missing on this order')
      return
    }
    if (items.length === 0) {
      showError('No products to buy again')
      return
    }

    let added = 0
    for (const item of items) {
      if (!item.product_id) continue
      addToCart(order.user_uuid, {
        productId: item.product_id,
        option: item.option || '',
        quantity: Math.max(1, Number(item.quantity) || 1),
        snapshotTitle: item.title,
        snapshotImage: item.image,
        snapshotSlug: item.slug,
      })
      added += 1
    }

    if (added === 0) {
      showError('Could not add products to cart')
      return
    }

    showSuccess(
      added === 1
        ? 'Added to cart — continue to checkout'
        : `Added ${added} items to cart — continue to checkout`
    )
    goProtected(router, `/checkout/${order.user_uuid}`)
  }

  useEffect(() => {
    if (ordersQuery.isError) {
      showError(
        (ordersQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordersQuery.isError, ordersQuery.error])

  const refreshAndClose = (closeFn: (v: boolean) => void) => async () => {
    await queryClient.invalidateQueries({ queryKey: manageKeys.orders(alignment) })
    closeFn(false)
  }

  const getActiveStep = (item: OrderType) => deriveOrderProgress(item).activeStep

  const openDialog = (order: OrderType, fn: (v: boolean) => void) => {
    setCurrentOrder(order)
    fn(true)
  }

  const runAction = (ready: boolean, blockedReason: string, action: () => void) => {
    if (!ready) {
      showError(blockedReason)
      return
    }
    action()
  }

  const stats = useMemo(() => {
    const base = { all: orders.length, pay: 0, ship: 0, done: 0, closed: 0 }
    for (const order of orders) {
      base[classifyOrder(order)] += 1
    }
    return base
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((item) => {
      if (filter !== 'all' && classifyOrder(item) !== filter) return false
      if (!q) return true
      const hay = [
        String(item.order_id),
        item.username,
        item.customer_username,
        ...(item.items || []).map((p) => `${p.title} ${p.option}`),
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [orders, filter, query])

  const filterChips: { id: OrderFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: stats.all },
    { id: 'pay', label: 'Awaiting payment', count: stats.pay },
    { id: 'ship', label: 'In progress', count: stats.ship },
    { id: 'done', label: 'Completed', count: stats.done },
    { id: 'closed', label: 'Cancelled', count: stats.closed },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <PackageCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Orders</h3>
            <p className="text-xs text-muted-foreground">
              {loading
                ? 'Loading…'
                : `${filteredOrders.length} shown · ${orders.length} total`}
            </p>
          </div>
        </div>

        <div className="flex overflow-hidden rounded-xl border border-border">
          {(['buy', 'sell'] as const).map((type) => (
            <button
              key={type}
              onClick={() => {
                setAlignment(type)
                setFilter('all')
                setQuery('')
              }}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors',
                alignment === type
                  ? 'bg-sky-500 text-white'
                  : 'bg-card text-muted-foreground hover:bg-muted/60'
              )}
            >
              {type === 'buy' ? <ShoppingBag className="h-4 w-4" /> : <Store className="h-4 w-4" />}
              {type === 'buy' ? 'Buying' : 'Selling'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {filterChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setFilter(chip.id)}
            className={cn(
              'rounded-xl border px-3 py-2.5 text-left transition-colors',
              filter === chip.id
                ? 'border-sky-500/40 bg-sky-500/10'
                : 'border-border bg-card hover:bg-muted/40'
            )}
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {chip.label}
            </p>
            <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">{chip.count}</p>
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by order ID, product, or counterparty"
          className="h-10 rounded-xl border-border bg-card pl-9"
        />
      </div>

      {loading ? (
        <div className="flex flex-col gap-4" aria-busy>
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : filteredOrders.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filteredOrders.map((item) => {
            const isVoided = VOIDED_STATUSES.includes(item.financial_status)
            const isRefunded = REFUNDED_STATUSES.includes(item.financial_status)
            const isClosed = isVoided || isRefunded
            const progress = deriveOrderProgress(item)
            const badge = statusBadge(item, alignment)
            const counterpartyName =
              alignment === 'buy' ? item.username : item.customer_username || item.username
            const counterpartyAvatar =
              alignment === 'buy' ? item.user_avatar_url : item.customer_avatar_url
            const paymentTx = pickPaymentTransaction(item.transactions)
            const showPayCountdown =
              !isClosed && !progress.paymentDone && item.financial_status === 'pending'

            return (
              <Card
                key={item.order_id}
                className="overflow-hidden rounded-2xl border-border shadow-sm"
              >
                <CardContent className="p-0">
                  {isClosed ? (
                    <OrderCancelledBanner order={item} />
                  ) : (
                    <div className="border-b border-border bg-muted/40 px-5 pb-4 pt-5 sm:px-6">
                      <OrderStepper activeStep={getActiveStep(item)} />
                    </div>
                  )}

                  {item.delivered_at ? (
                    <div className="border-b border-border bg-sky-500/5 px-5 py-3 sm:px-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                          <PackageCheck className="h-3.5 w-3.5" />
                          Delivery submitted
                          {item.buyer_received_at ? ' · Buyer confirmed receipt' : ''}
                        </p>
                        {item.delivery_url ? (
                          <a
                            href={item.delivery_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 underline underline-offset-2 hover:text-sky-700"
                          >
                            Open delivery link
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                      {item.delivery_note ? (
                        <p className="mt-1.5 whitespace-pre-wrap rounded-lg bg-background/80 px-3 py-2 text-xs text-foreground">
                          {item.delivery_note}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {item.refund_status ? (
                    <div
                      className={cn(
                        'border-b border-border px-5 py-3 text-xs sm:px-6',
                        item.refund_status === 'refunded'
                          ? 'bg-emerald-500/5 text-emerald-800'
                          : item.refund_status === 'partial'
                            ? 'bg-sky-500/5 text-sky-800'
                            : item.refund_status === 'declined'
                              ? 'bg-red-500/5 text-red-800'
                              : 'bg-orange-500/5 text-orange-800'
                      )}
                    >
                      <p className="font-semibold">
                        {item.refund_status === 'refunded'
                          ? 'Refund completed'
                          : item.refund_status === 'partial'
                            ? 'Partial refund recorded · order still open'
                            : item.refund_status === 'declined'
                              ? 'Refund declined by seller'
                              : 'Refund in progress · waiting for seller response'}
                      </p>
                      {item.refund_tx_hash ? (
                        <p className="mt-1 font-mono text-[11px] break-all">
                          Refund proof: {item.refund_tx_hash}
                        </p>
                      ) : null}
                      {item.refund_note ? (
                        <p className="mt-1 whitespace-pre-wrap">{item.refund_note}</p>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="flex flex-col gap-4 p-5 sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="gap-1 rounded-lg border-border bg-muted/50 font-mono text-[11px] text-muted-foreground"
                          >
                            <Hash className="h-3 w-3" />
                            {item.order_id}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={cn('rounded-lg text-[11px] font-medium', badge.className)}
                          >
                            {badge.label}
                          </Badge>
                          {item.financial_status === 'partially_paid' &&
                          !progress.paymentDone &&
                          !isClosed ? (
                            <Badge
                              variant="outline"
                              className="rounded-lg border-amber-500/30 bg-amber-500/10 text-[11px] font-medium text-amber-700"
                            >
                              Partially paid
                              {item.paid_crypto_amount && item.remaining_crypto_amount
                                ? ` · ${item.paid_crypto_amount} paid, ${item.remaining_crypto_amount} remaining`
                                : ''}
                            </Badge>
                          ) : item.detect_transaction === 'true' &&
                            !progress.paymentDone &&
                            !isClosed ? (
                            <Badge
                              variant="outline"
                              className="rounded-lg border-emerald-500/30 bg-emerald-500/10 text-[11px] font-medium text-emerald-700"
                            >
                              Payment detected · awaiting seller confirmation
                            </Badge>
                          ) : null}
                          {isPartialRefundStatus(item.financial_status) ? (
                            <Badge
                              variant="outline"
                              className="rounded-lg border-amber-500/30 bg-amber-500/10 text-[11px] font-medium text-amber-700"
                            >
                              Partially refunded
                              {item.refund_amount ? ` · ${item.refund_amount}` : ''}
                            </Badge>
                          ) : null}
                          {item.refund_requested === 'true' &&
                          !REFUNDED_STATUSES.includes(item.financial_status) ? (
                            <Badge
                              variant="outline"
                              className="rounded-lg border-orange-500/30 bg-orange-500/10 text-[11px] font-medium text-orange-700"
                            >
                              Refund requested
                            </Badge>
                          ) : null}
                          {showPayCountdown ? (
                            <PaymentCountdown order={item} className="h-7 py-1 text-xs" />
                          ) : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="h-3.5 w-3.5" />
                            Created {formatOrderTime(item.create_time)}
                          </span>
                          {item.update_time && item.update_time !== item.create_time ? (
                            <span>Updated {formatOrderTime(item.update_time)}</span>
                          ) : null}
                          <span>
                            {item.items?.length || 0} item
                            {(item.items?.length || 0) !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>

                      <button
                        className="flex items-center gap-2 self-start rounded-xl border border-border bg-card px-2.5 py-1.5 transition-opacity hover:opacity-80"
                        onClick={() => {
                          void router.push(`/profile/${counterpartyName}`)
                        }}
                      >
                        <Avatar className="h-7 w-7">
                          <AvatarImage
                            src={GetAbosolutePathByRelative(counterpartyAvatar, 'avatar')}
                          />
                          <AvatarFallback>
                            {counterpartyName?.[0]?.toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-left">
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            {alignment === 'buy' ? 'Seller' : 'Buyer'}
                          </p>
                          <p className="text-sm font-medium leading-none">{counterpartyName}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </div>

                    <div
                      className="flex cursor-pointer flex-col gap-3"
                      onClick={() => navigateTo(router, item.order_status_url)}
                    >
                      {(item.items || []).map((productItem, pi) => (
                        <div key={pi} className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <RemoteImage
                              src={GetAbosolutePathByRelative(productItem.image)}
                              alt="product"
                              width={64}
                              height={64}
                              className="h-16 w-16 shrink-0 rounded-xl border object-cover"
                            />
                            <div className="min-w-0">
                              <p className="line-clamp-1 text-sm font-semibold">
                                {productItem.title}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {productItem.option || 'Default'}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-semibold">
                              {productItem.price} {item.currency}
                            </p>
                            <p className="text-xs text-muted-foreground">×{productItem.quantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-[1.2fr_0.8fr]">
                      <div className="flex flex-col gap-1">
                        {[
                          { label: 'Subtotal', value: item.sub_total_price, kind: 'add' as const },
                          { label: 'Tax', value: item.total_tax, kind: 'add' as const },
                          { label: 'Service fee', value: item.total_tip, kind: 'add' as const },
                          {
                            label: 'Discount',
                            value: item.total_discounts,
                            kind: 'discount' as const,
                          },
                        ]
                          .filter(({ value }) => Number(value) > 0)
                          .map(({ label, value, kind }) => (
                            <div
                              key={label}
                              className={
                                kind === 'discount'
                                  ? 'flex justify-between text-sm text-emerald-600'
                                  : 'flex justify-between text-sm text-muted-foreground'
                              }
                            >
                              <span>{label}</span>
                              <span>
                                {kind === 'discount' ? '−' : ''}
                                {value} {item.currency}
                              </span>
                            </div>
                          ))}
                        <div className="mt-1 flex justify-between border-t border-border pt-1 text-sm font-bold">
                          <span>Total</span>
                          <span>
                            {item.total_price || 0} {item.currency}
                          </span>
                        </div>
                      </div>

                      <div className="rounded-xl border border-border bg-muted/30 p-3">
                        <p className="mb-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          <Coins className="h-3.5 w-3.5" /> Crypto payment
                        </p>
                        {paymentTx?.blockchain ? (
                          <div className="space-y-1 text-xs">
                            <p className="font-medium text-foreground">
                              {paymentTx.blockchain.crypto_amount} {paymentTx.blockchain.token}
                            </p>
                            <p className="text-muted-foreground">
                              Status: {paymentTx.transaction_status || '—'}
                            </p>
                            {paymentTx.blockchain.hash ? (
                              <p className="font-mono text-muted-foreground">
                                Tx {OmitMiddleString(paymentTx.blockchain.hash, 6)}
                              </p>
                            ) : null}
                            {paymentTx.blockchain.to_address ? (
                              <p className="font-mono text-muted-foreground">
                                To {OmitMiddleString(paymentTx.blockchain.to_address, 5)}
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            {progress.paymentDone
                              ? 'Payment recorded'
                              : 'No on-chain payment linked yet'}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
                      <div className="flex flex-col gap-2">
                        <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <CreditCard className="h-3.5 w-3.5" /> Payment
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 justify-start gap-1.5 text-xs"
                          onClick={() => openDialog(item, setOpenBlockchainDialog)}
                        >
                          <Link2 className="h-3.5 w-3.5" /> Check blockchain
                        </Button>

                        {alignment === 'buy' ? (
                          <>
                            <Button
                              size="sm"
                              className="h-8 justify-start gap-1.5 bg-red-500 text-xs text-white hover:bg-red-600 disabled:opacity-40"
                              disabled={
                                progress.paymentDone ||
                                isClosed ||
                                (getPaymentExpireAt(item) > 0 &&
                                  Date.now() >= getPaymentExpireAt(item))
                              }
                              onClick={() =>
                                runAction(
                                  !progress.paymentDone &&
                                    !isClosed &&
                                    !(
                                      getPaymentExpireAt(item) > 0 &&
                                      Date.now() >= getPaymentExpireAt(item)
                                    ),
                                  progress.paymentDone
                                    ? 'This order is already paid'
                                    : isClosed
                                      ? 'This order is closed'
                                      : 'Payment window expired. Buy again to place a new order.',
                                  () => goToPay(item)
                                )
                              }
                            >
                              <CreditCard className="h-3.5 w-3.5" /> Go to pay
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              className="h-8 justify-start gap-1.5 bg-emerald-500 text-xs text-white hover:bg-emerald-600 disabled:opacity-40"
                              disabled={
                                progress.paymentDone ||
                                isClosed ||
                                listDetectedPaymentTxs(item.transactions).length === 0
                              }
                              onClick={() =>
                                runAction(
                                  !progress.paymentDone &&
                                    !isClosed &&
                                    listDetectedPaymentTxs(item.transactions).length > 0,
                                  progress.paymentDone
                                    ? 'Payment already confirmed'
                                    : isClosed
                                      ? 'Order is closed'
                                      : item.financial_status === 'partially_paid'
                                        ? 'Order is only partially paid; waiting for remaining balance'
                                        : 'No detected on-chain payment yet',
                                  () => openDialog(item, setOpenConfirmPaymentDialog)
                                )
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Confirm payment
                            </Button>
                            <Button
                              size="sm"
                              className="h-8 justify-start gap-1.5 bg-teal-500 text-xs text-white hover:bg-teal-600 disabled:opacity-40"
                              disabled={
                                !progress.paymentDone ||
                                REFUNDED_STATUSES.includes(item.financial_status) ||
                                VOIDED_STATUSES.includes(item.financial_status)
                              }
                              onClick={() =>
                                runAction(
                                  progress.paymentDone &&
                                    !REFUNDED_STATUSES.includes(item.financial_status) &&
                                    !VOIDED_STATUSES.includes(item.financial_status),
                                  !progress.paymentDone
                                    ? 'Payment not confirmed yet'
                                    : 'Order is already closed or refunded',
                                  () => openDialog(item, setOpenConfirmRefundDialog)
                                )
                              }
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Confirm refund
                            </Button>
                          </>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <FileText className="h-3.5 w-3.5" /> Actions
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 justify-start gap-1.5 text-xs"
                          onClick={() => openDialog(item, setOpenOrderDetailsDialog)}
                        >
                          <FileText className="h-3.5 w-3.5" /> Order details
                        </Button>

                        {alignment === 'buy' ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 justify-start gap-1.5 text-xs"
                              onClick={() => buyAgain(item)}
                            >
                              <ShoppingCart className="h-3.5 w-3.5" /> Buy again
                            </Button>
                            {item.ratings?.length > 0 ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 justify-start gap-1.5 text-xs disabled:opacity-40"
                                disabled={!progress.orderDone}
                                onClick={() =>
                                  runAction(
                                    progress.orderDone,
                                    'Order must be completed before viewing ratings',
                                    () => openDialog(item, setOpenOrderRatingDialog)
                                  )
                                }
                              >
                                <Star className="h-3.5 w-3.5" /> Manage rating
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                className="h-8 justify-start gap-1.5 bg-amber-500 text-xs text-white hover:bg-amber-600 disabled:opacity-40"
                                disabled={!progress.orderDone}
                                onClick={() =>
                                  runAction(
                                    progress.orderDone,
                                    'Order must be completed before rating',
                                    () => openDialog(item, setPostOpenOrderRateDialog)
                                  )
                                }
                              >
                                <Star className="h-3.5 w-3.5" /> Rate now
                              </Button>
                            )}
                            {item.delivered_at ? (
                              <Button
                                size="sm"
                                className="h-8 justify-start gap-1.5 bg-emerald-500 text-xs text-white hover:bg-emerald-600 disabled:opacity-40"
                                disabled={progress.orderDone || isClosed || confirmReceipt.isPending}
                                onClick={async () => {
                                  try {
                                    await confirmReceipt.mutateAsync({ order_id: item.order_id })
                                    await queryClient.invalidateQueries({
                                      queryKey: manageKeys.orders(alignment),
                                    })
                                    showSuccess('Receipt confirmed — order completed')
                                  } catch (e) {
                                    showError(getErrorMessage(e, 'Could not confirm receipt'))
                                  }
                                }}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {progress.orderDone ? 'Receipt confirmed' : 'Confirm receipt'}
                              </Button>
                            ) : null}
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 justify-start gap-1.5 text-xs disabled:opacity-40"
                              disabled={
                                !progress.paymentDone ||
                                item.refund_status === 'requested' ||
                                REFUNDED_STATUSES.includes(item.financial_status) ||
                                VOIDED_STATUSES.includes(item.financial_status)
                              }
                              onClick={() =>
                                runAction(
                                  progress.paymentDone &&
                                    item.refund_status !== 'requested' &&
                                    !REFUNDED_STATUSES.includes(item.financial_status) &&
                                    !VOIDED_STATUSES.includes(item.financial_status),
                                  !progress.paymentDone
                                    ? 'Refund is only available after payment'
                                    : item.refund_status === 'requested'
                                      ? 'Refund already requested'
                                      : 'Order is already closed or refunded',
                                  () => openDialog(item, setOpenRequestRefundDialog)
                                )
                              }
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              {item.refund_status === 'requested'
                                ? 'Refund in progress'
                                : item.refund_status === 'declined'
                                  ? 'Request refund again'
                                  : 'Request refund'}
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 justify-start gap-1.5 border-sky-500/40 text-xs text-sky-700 hover:bg-sky-500/10 disabled:opacity-40"
                              disabled={!progress.paymentDone || progress.orderDone || isClosed}
                              onClick={() =>
                                runAction(
                                  progress.paymentDone && !progress.orderDone && !isClosed,
                                  !progress.paymentDone
                                    ? 'Confirm payment first'
                                    : 'Order is already completed or closed',
                                  () => openDialog(item, setOpenDeliverDialog)
                                )
                              }
                            >
                              <PackageCheck className="h-3.5 w-3.5" />
                              {item.delivered_at ? 'Update delivery' : 'Submit delivery'}
                            </Button>
                            <Button
                              size="sm"
                              className="h-8 justify-start gap-1.5 bg-sky-500 text-xs text-white hover:bg-sky-600 disabled:opacity-40"
                              disabled={
                                !progress.paymentDone ||
                                !progress.receiptDone ||
                                progress.orderDone ||
                                isClosed
                              }
                              onClick={() =>
                                runAction(
                                  progress.paymentDone &&
                                    progress.receiptDone &&
                                    !progress.orderDone &&
                                    !isClosed,
                                  !progress.paymentDone
                                    ? 'Confirm payment first'
                                    : !progress.receiptDone
                                      ? 'Payment confirmation is still processing'
                                      : progress.orderDone
                                        ? 'Order already completed'
                                        : 'Order is closed',
                                  () => openDialog(item, setOpenConfirmDialog)
                                )
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Complete order
                            </Button>
                          </>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 justify-start gap-1.5 text-xs text-red-500 hover:text-red-600"
                          onClick={() => openDialog(item, setOpenDeleteOrderDialog)}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete order
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <ShoppingBag className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="font-semibold text-foreground">
            {orders.length === 0 ? 'No orders yet' : 'No matching orders'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {orders.length === 0
              ? alignment === 'buy'
                ? 'Orders you place will appear here.'
                : 'Orders from your products will appear here.'
              : 'Try another filter or search term.'}
          </p>
        </div>
      )}

      {currentOrder && (
        <>
          <BlockchainDialog
            currency={currentOrder.currency}
            transactions={currentOrder.transactions ?? []}
            openDialog={openBlockchainDialog}
            handleCloseDialog={refreshAndClose(setOpenBlockchainDialog)}
            showGoToPay={
              alignment === 'buy' &&
              currentOrder.payment_confirmed === 'false' &&
              !VOIDED_STATUSES.includes(currentOrder.financial_status) &&
              !REFUNDED_STATUSES.includes(currentOrder.financial_status)
            }
            onGoToPay={() => goToPay(currentOrder)}
          />
          <ConfirmPaymentDialog
            orderId={currentOrder.order_id}
            confirmNumber={currentOrder.payment_confirmed_number}
            transactions={currentOrder.transactions?.filter(
              (item: TransactionType) => item.transaction_model !== 'default'
            )}
            openDialog={openConfirmPaymentDialog}
            handleCloseDialog={refreshAndClose(setOpenConfirmPaymentDialog)}
          />
          <ConfirmOrderDialog
            orderId={currentOrder.order_id}
            confirmNumber={currentOrder.confirmed_number}
            openDialog={openConfirmDialog}
            handleCloseDialog={refreshAndClose(setOpenConfirmDialog)}
          />
          <OrderDetailsDialog
            order={currentOrder}
            alignment={alignment}
            openDialog={openOrderDetailsDialog}
            handleCloseDialog={refreshAndClose(setOpenOrderDetailsDialog)}
            onGoToPay={() => goToPay(currentOrder)}
            onCheckBlockchain={() => setOpenBlockchainDialog(true)}
            onBuyAgain={() => buyAgain(currentOrder)}
          />
          <PostOrderRateDialog
            orderId={currentOrder.order_id}
            orderItems={currentOrder.items}
            openDialog={openPostOrderRateDialog}
            handleCloseDialog={refreshAndClose(setPostOpenOrderRateDialog)}
          />
          <OrderRatingDialog
            ratings={currentOrder.ratings}
            openDialog={openOrderRatingDialog}
            handleCloseDialog={refreshAndClose(setOpenOrderRatingDialog)}
          />
          <RequestRefundDialog
            orderId={currentOrder.order_id}
            openDialog={openRequestRefundDialog}
            handleCloseDialog={refreshAndClose(setOpenRequestRefundDialog)}
          />
          <ConfirmRefundDialog
            orderId={currentOrder.order_id}
            cancelReason={currentOrder.cancel_reason}
            refundStatus={currentOrder.refund_status}
            refundAmount={currentOrder.refund_amount}
            totalPrice={currentOrder.total_price}
            currency={currentOrder.currency}
            openDialog={openConfirmRefundDialog}
            handleCloseDialog={refreshAndClose(setOpenConfirmRefundDialog)}
          />
          <DeliverOrderDialog
            orderId={currentOrder.order_id}
            initialNote={currentOrder.delivery_note}
            initialUrl={currentOrder.delivery_url}
            openDialog={openDeliverDialog}
            handleCloseDialog={refreshAndClose(setOpenDeliverDialog)}
          />
          <DeleteOrderDialog
            orderId={currentOrder.order_id}
            voidsUnpaid={
              alignment === 'buy' &&
              currentOrder.payment_confirmed !== 'true' &&
              currentOrder.financial_status === 'pending'
            }
            openDialog={openDeleteOrderDialog}
            handleCloseDialog={refreshAndClose(setOpenDeleteOrderDialog)}
          />
        </>
      )}
    </div>
  )
}

export default ManageOrder
