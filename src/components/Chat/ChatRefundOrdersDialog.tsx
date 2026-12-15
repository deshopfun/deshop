import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RotateCcw, ShoppingBag, ExternalLink } from 'lucide-react'
import { useManageOrders, manageKeys } from '@/hooks/queries/useManage'
import { useQueryClient } from '@tanstack/react-query'
import type { OrderType } from '@/utils/types'
import {
  isPartialRefundStatus,
  REFUNDED_STATUSES,
  VOIDED_STATUSES,
} from '@/utils/paymentStatus'
import RequestRefundDialog from '@/components/Dialog/RequestRefundDialog'
import ConfirmRefundDialog from '@/components/Dialog/ConfirmRefundDialog'
import Link from 'next/link'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  peerUuid: string
  peerUsername: string
}

export default function ChatRefundOrdersDialog({
  open,
  onOpenChange,
  peerUuid,
  peerUsername,
}: Props) {
  const queryClient = useQueryClient()
  const buyQuery = useManageOrders('buy', open)
  const sellQuery = useManageOrders('sell', open)
  const [reqOrder, setReqOrder] = useState<OrderType | null>(null)
  const [confirmOrder, setConfirmOrder] = useState<OrderType | null>(null)

  const buyOrders = (buyQuery.data ?? []).filter(
    (o) =>
      o.user_uuid === peerUuid &&
      o.payment_confirmed === 'true' &&
      !VOIDED_STATUSES.includes(o.financial_status)
  )
  const sellOrders = (sellQuery.data ?? []).filter(
    (o) =>
      o.customer_uuid === peerUuid &&
      o.payment_confirmed === 'true' &&
      !VOIDED_STATUSES.includes(o.financial_status)
  )

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: manageKeys.orders('buy') }),
      queryClient.invalidateQueries({ queryKey: manageKeys.orders('sell') }),
    ])
  }

  const loading = buyQuery.isLoading || sellQuery.isLoading
  const empty = !loading && buyOrders.length === 0 && sellOrders.length === 0

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <ShoppingBag className="h-4 w-4 text-sky-500" />
              Orders &amp; Refunds with @{peerUsername}
            </DialogTitle>
          </DialogHeader>

          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Loading orders…</p>
          ) : empty ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No paid orders found with @{peerUsername}.
            </p>
          ) : (
            <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
              {buyOrders.map((o) => {
                const isRefunded = REFUNDED_STATUSES.includes(o.financial_status)
                const isPartial = isPartialRefundStatus(o.financial_status)
                const isRequested = o.refund_status === 'requested'
                const refundLabel = isRefunded
                  ? 'Refunded'
                  : isPartial
                    ? 'Partially refunded'
                    : isRequested
                      ? 'In progress'
                      : 'Request refund'
                return (
                  <div
                    key={`buy-${o.order_id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px]">
                          Bought
                        </Badge>
                        {isPartial ? (
                          <Badge
                            variant="outline"
                            className="border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-700"
                          >
                            Partial refund
                          </Badge>
                        ) : null}
                        <Link
                          href={`/order/${o.order_id}`}
                          className="inline-flex items-center gap-1 font-mono text-xs text-sky-600 hover:underline"
                        >
                          #{o.order_id}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {o.currency} {o.total_price}
                        {o.refund_amount ? ` · refunded ${o.refund_amount}` : ''}
                        {o.refund_status ? ` · ${o.refund_status}` : ''}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 shrink-0 gap-1 text-xs"
                      disabled={isRefunded || isRequested}
                      onClick={() => setReqOrder(o)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {refundLabel}
                    </Button>
                  </div>
                )
              })}

              {sellOrders.map((o) => {
                const isRefunded = REFUNDED_STATUSES.includes(o.financial_status)
                const isPartial = isPartialRefundStatus(o.financial_status)
                const actionLabel = isRefunded
                  ? 'Refunded'
                  : isPartial
                    ? 'Refund remainder'
                    : 'Process refund'
                return (
                  <div
                    key={`sell-${o.order_id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px]">
                          Sold
                        </Badge>
                        {isPartial ? (
                          <Badge
                            variant="outline"
                            className="border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-700"
                          >
                            Partial refund
                          </Badge>
                        ) : null}
                        <Link
                          href={`/order/${o.order_id}`}
                          className="inline-flex items-center gap-1 font-mono text-xs text-sky-600 hover:underline"
                        >
                          #{o.order_id}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {o.currency} {o.total_price}
                        {o.refund_amount ? ` · refunded ${o.refund_amount}` : ''}
                        {o.refund_status ? ` · ${o.refund_status}` : ''}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      className="h-8 shrink-0 gap-1 bg-teal-500 text-xs text-white hover:bg-teal-600"
                      disabled={isRefunded}
                      onClick={() => setConfirmOrder(o)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {actionLabel}
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {reqOrder ? (
        <RequestRefundDialog
          orderId={reqOrder.order_id}
          openDialog={!!reqOrder}
          handleCloseDialog={async () => {
            setReqOrder(null)
            await refreshAll()
          }}
        />
      ) : null}

      {confirmOrder ? (
        <ConfirmRefundDialog
          orderId={confirmOrder.order_id}
          cancelReason={confirmOrder.cancel_reason}
          refundStatus={confirmOrder.refund_status}
          refundAmount={confirmOrder.refund_amount}
          totalPrice={confirmOrder.total_price}
          currency={confirmOrder.currency}
          openDialog={!!confirmOrder}
          handleCloseDialog={async () => {
            setConfirmOrder(null)
            await refreshAll()
          }}
        />
      ) : null}
    </>
  )
}
