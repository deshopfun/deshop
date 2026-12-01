import type { OrderType } from '@/utils/types'
import { Ban } from 'lucide-react'
import { VOIDED_STATUSES } from '@/utils/paymentStatus'

export default function OrderCancelledBanner({ order }: { order: OrderType }) {
  const isVoided = VOIDED_STATUSES.includes(order.financial_status)
  return (
    <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-6 pb-4 pt-5">
      <Ban className="h-5 w-5 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-sm font-semibold text-foreground">
          {isVoided ? 'Order cancelled' : 'Order refunded'}
        </p>
        {order.cancel_reason && (
          <p className="mt-0.5 text-xs text-muted-foreground">{order.cancel_reason}</p>
        )}
      </div>
    </div>
  )
}