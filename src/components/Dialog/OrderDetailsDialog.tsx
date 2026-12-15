import { OrderType } from '@/utils/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { OmitMiddleString, OrderStatusText } from '@/utils/strings'
import { deriveOrderProgress } from '@/utils/orderProgress'
import { pickPaymentTransaction } from '@/utils/paymentTx'
import {
  isPartialRefundStatus,
  REFUNDED_STATUSES,
  VOIDED_STATUSES,
} from '@/utils/paymentStatus'
import { getPaymentExpireAt } from '@/utils/paymentExpire'
import {
  FileText,
  CreditCard,
  Link2,
  ShoppingCart,
  Package,
  Hash,
  Clock3,
  Coins,
  Copy,
  Check,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { currencySymbol, normalizeFiat, useFiatDisplay } from '@/hooks/useDisplayCurrency'

interface DialogType {
  order: OrderType
  alignment: 'buy' | 'sell'
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
  onGoToPay?: () => void
  onCheckBlockchain?: () => void
  onBuyAgain?: () => void
}

function hasAmount(amount: string | number | undefined) {
  const n = Number(amount)
  return Number.isFinite(n) && n !== 0
}

export default function OrderDetailsDialog({
  order,
  alignment,
  openDialog,
  handleCloseDialog,
  onGoToPay,
  onCheckBlockchain,
  onBuyAgain,
}: DialogType) {
  const [copied, setCopied] = useState(false)
  const listing = normalizeFiat(order.currency)
  const moneyFmt = useFiatDisplay({ fromCurrencies: [listing] })
  const progress = deriveOrderProgress(order)
  const paymentTx = pickPaymentTransaction(order.transactions)
  const isClosed =
    VOIDED_STATUSES.includes(order.financial_status) ||
    REFUNDED_STATUSES.includes(order.financial_status)
  const statusLabel = OrderStatusText(
    alignment,
    order.financial_status,
    progress.paymentDone,
    progress.receiptDone,
    progress.orderDone,
    order.cancel_reason_type
  )
  const counterparty =
    alignment === 'buy'
      ? { name: order.username, avatar: order.user_avatar_url, role: 'Seller' }
      : {
          name: order.customer_username,
          avatar: order.customer_avatar_url,
          role: 'Buyer',
        }

  const expireAt = getPaymentExpireAt(order)
  const paymentExpired =
    !progress.paymentDone && expireAt > 0 && Date.now() >= expireAt
  const canGoToPay =
    alignment === 'buy' && order.payment_confirmed === 'false' && !isClosed && !paymentExpired
  const canBuyAgain = alignment === 'buy' && (order.items?.length ?? 0) > 0

  const onOpenChange = (open: boolean) => {
    if (!open) void handleCloseDialog()
  }

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(String(order.order_id))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore
    }
  }

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-lg">
        <div className="shrink-0 bg-[linear-gradient(135deg,#0f172a,#334155)] px-6 py-6 text-center text-white">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
            <FileText className="h-7 w-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Order details</DialogTitle>
          </DialogHeader>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Badge
              variant="outline"
              className="gap-1 rounded-md border-white/25 bg-white/10 text-[11px] text-white"
            >
              <Hash className="h-3 w-3" />
              {order.order_id}
              <button
                type="button"
                className="ml-0.5 rounded p-0.5 hover:bg-white/15"
                onClick={() => void copyOrderId()}
                aria-label="Copy order id"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </button>
            </Badge>
            <Badge
              variant="outline"
              className={cn(
                'rounded-md border-white/20 text-[11px]',
                isClosed
                  ? 'bg-white/10 text-white/80'
                  : progress.orderDone
                    ? 'bg-emerald-500/25 text-emerald-100'
                    : progress.paymentDone
                      ? 'bg-sky-500/25 text-sky-100'
                      : 'bg-amber-500/25 text-amber-100'
              )}
            >
              {statusLabel}
            </Badge>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={GetAbosolutePathByRelative(counterparty.avatar) || undefined} />
              <AvatarFallback>{(counterparty.name || '?').slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {counterparty.role}
              </p>
              <p className="truncate text-sm font-semibold">{counterparty.name || '—'}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Items
            </p>
            {(order.items ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No items on this order.</p>
            ) : (
              <ul className="space-y-2">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.product_id}-${item.option}-${idx}`}
                    className="flex gap-3 rounded-xl border border-border p-2.5"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {item.image ? (
                        <RemoteImage
                          src={GetAbosolutePathByRelative(item.image)}
                          alt={item.title || 'product'}
                          width={56}
                          height={56}
                          className="h-14 w-14 object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="h-5 w-5 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.title || 'Product'}</p>
                      {item.option ? (
                        <p className="truncate text-xs text-muted-foreground">{item.option}</p>
                      ) : null}
                      <p className="mt-1 text-xs text-muted-foreground">
                        ×{item.quantity} · {moneyFmt.format(item.price, listing)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-border p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Totals
            </p>
            <div className="space-y-1.5 text-sm">
              {hasAmount(order.sub_total_price) ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="tabular-nums">{moneyFmt.format(order.sub_total_price, listing)}</span>
                </div>
              ) : null}
              {hasAmount(order.total_tax) ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="tabular-nums">{moneyFmt.format(order.total_tax, listing)}</span>
                </div>
              ) : null}
              {hasAmount(order.total_tip) ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service fee</span>
                  <span className="tabular-nums">{moneyFmt.format(order.total_tip, listing)}</span>
                </div>
              ) : null}
              {hasAmount(order.total_discounts) ? (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span className="tabular-nums">−{moneyFmt.format(order.total_discounts, listing)}</span>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-dashed border-border pt-2 text-base font-semibold">
                <span>Total</span>
                <span className="text-right tabular-nums">
                  {moneyFmt.format(order.total_price || '0', listing)}
                  {moneyFmt.toCurrency !== listing ? (
                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                      {currencySymbol(listing)}
                      {order.total_price || '0'} {listing}
                    </span>
                  ) : null}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <StatusChip
              label="Payment"
              done={progress.paymentDone}
              text={progress.paymentDone ? 'Confirmed' : paymentExpired ? 'Expired' : 'Pending'}
            />
            <StatusChip
              label="Order"
              done={progress.orderDone}
              text={progress.orderDone ? 'Completed' : 'Open'}
            />
            <StatusChip label="Finance" done={!isClosed} text={order.financial_status || '—'} />
            {order.refund_requested === 'true' || isPartialRefundStatus(order.financial_status) ? (
              <StatusChip
                label="Refund"
                done={REFUNDED_STATUSES.includes(order.financial_status)}
                text={
                  REFUNDED_STATUSES.includes(order.financial_status)
                    ? 'Refunded'
                    : isPartialRefundStatus(order.financial_status)
                      ? 'Partial'
                      : 'Requested'
                }
              />
            ) : null}
          </div>
          {order.refund_requested === 'true' && order.cancel_reason ? (
            <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-3 text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-orange-700">
                Refund reason
              </p>
              <p className="mt-1 whitespace-pre-wrap text-foreground">{order.cancel_reason}</p>
            </div>
          ) : null}

          {paymentTx?.blockchain ? (
            <div className="rounded-xl border border-border bg-muted/20 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Coins className="h-3.5 w-3.5" /> Crypto payment
              </p>
              <div className="space-y-1.5 text-sm">
                {paymentTx.blockchain.crypto_amount ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-medium">
                      {paymentTx.blockchain.crypto_amount} {paymentTx.blockchain.token}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Status</span>
                  <span>{paymentTx.transaction_status || '—'}</span>
                </div>
                {paymentTx.blockchain.hash ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Tx</span>
                    <span className="font-mono text-xs">
                      {OmitMiddleString(paymentTx.blockchain.hash, 6)}
                    </span>
                  </div>
                ) : paymentTx.blockchain.address ? (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Pay to</span>
                    <span className="font-mono text-xs">
                      {OmitMiddleString(String(paymentTx.blockchain.address), 5)}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {order.delivered_at ? (
            <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-sky-700">
                  Delivery submitted
                  {order.buyer_received_at ? ' · Buyer confirmed receipt' : ''}
                </p>
                {order.delivery_url ? (
                  <a
                    href={order.delivery_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-sky-600 underline underline-offset-2"
                  >
                    Open link
                  </a>
                ) : null}
              </div>
              {order.delivery_note ? (
                <p className="mt-1.5 whitespace-pre-wrap rounded-lg bg-background/80 px-2.5 py-2 text-foreground">
                  {order.delivery_note}
                </p>
              ) : null}
            </div>
          ) : null}

          {order.refund_status ? (
            <div
              className={cn(
                'rounded-xl border p-3 text-xs',
                order.refund_status === 'refunded'
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-800'
                  : order.refund_status === 'declined'
                    ? 'border-red-500/30 bg-red-500/5 text-red-800'
                    : 'border-orange-500/30 bg-orange-500/5 text-orange-800'
              )}
            >
              <p className="font-semibold">
                {order.refund_status === 'refunded'
                  ? 'Refund completed'
                  : order.refund_status === 'declined'
                    ? 'Refund declined by seller'
                    : 'Refund in progress · waiting for seller response'}
              </p>
              {order.refund_tx_hash ? (
                <p className="mt-1 font-mono text-[11px] break-all">
                  Refund proof: {order.refund_tx_hash}
                </p>
              ) : null}
              {order.refund_note ? (
                <p className="mt-1 whitespace-pre-wrap">{order.refund_note}</p>
              ) : null}
            </div>
          ) : null}

          {order.events && order.events.length > 0 ? (
            <div className="rounded-xl border border-border p-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Order timeline
              </p>
              <ol className="relative ml-1.5 space-y-2 border-l border-border pl-3">
                {order.events.map((ev, idx) => (
                  <li key={`${ev.event_type}-${ev.create_time}-${idx}`} className="relative text-xs">
                    <span className="absolute -left-[17px] top-1.5 h-2 w-2 rounded-full bg-sky-500" />
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-medium capitalize text-foreground">
                        {ev.event_type.replace(/_/g, ' ')} ({ev.actor_role})
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(Number(ev.create_time)).toLocaleString()}
                      </span>
                    </div>
                    {ev.message ? (
                      <p className="mt-0.5 whitespace-pre-wrap text-[11px] text-muted-foreground">
                        {ev.message}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <div className="space-y-0.5">
              <p>Created {new Date(Number(order.create_time)).toLocaleString()}</p>
              <p>Updated {new Date(Number(order.update_time)).toLocaleString()}</p>
              {order.cancel_reason ? <p>Cancel reason: {order.cancel_reason}</p> : null}
            </div>
          </div>
        </div>

        <DialogFooter className="shrink-0 flex-col gap-2 border-t border-border px-6 py-4 sm:flex-col">
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
            {canGoToPay && onGoToPay ? (
              <Button
                className="h-10 gap-1.5 rounded-xl bg-red-500 text-white hover:bg-red-600"
                onClick={() => {
                  void handleCloseDialog()
                  onGoToPay()
                }}
              >
                <CreditCard className="h-4 w-4" /> Go to pay
              </Button>
            ) : null}
            {onCheckBlockchain ? (
              <Button
                variant="outline"
                className="h-10 gap-1.5 rounded-xl"
                onClick={() => {
                  void handleCloseDialog()
                  onCheckBlockchain()
                }}
              >
                <Link2 className="h-4 w-4" /> Check blockchain
              </Button>
            ) : null}
            {canBuyAgain && onBuyAgain ? (
              <Button
                variant="outline"
                className="h-10 gap-1.5 rounded-xl"
                onClick={() => {
                  void handleCloseDialog()
                  onBuyAgain()
                }}
              >
                <ShoppingCart className="h-4 w-4" /> Buy again
              </Button>
            ) : null}
            <Button
              variant="outline"
              className="h-10 rounded-xl"
              onClick={() => void handleCloseDialog()}
            >
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function StatusChip({
  label,
  done,
  text,
}: {
  label: string
  done: boolean
  text: string
}) {
  return (
    <div className="rounded-xl border border-border px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          'mt-0.5 text-sm font-medium',
          done ? 'text-emerald-700' : 'text-foreground'
        )}
      >
        {text}
      </p>
    </div>
  )
}
