import { useEffect, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCountdown, getPaymentExpireAt } from '@/utils/paymentExpire'
import type { OrderType } from '@/utils/types'

type Props = {
  order: Pick<
    OrderType,
    'create_time' | 'payment_expire_time' | 'payment_timeout_ms' | 'financial_status'
  >
  /** When false, still compute expiry but hide the chip (e.g. success step). */
  visible?: boolean
  className?: string
  onExpired?: () => void
}

export default function PaymentCountdown({
  order,
  visible = true,
  className,
  onExpired,
}: Props) {
  const partialGrace = order.financial_status === 'partially_paid'
  const expireAt = getPaymentExpireAt(order)
  const [now, setNow] = useState(() => Date.now())
  const firedExpire = useRef(false)

  useEffect(() => {
    firedExpire.current = false
    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [expireAt])

  const remaining = expireAt - now
  const expired = remaining <= 0

  useEffect(() => {
    if (!expired || firedExpire.current) return
    firedExpire.current = true
    onExpired?.()
  }, [expired, onExpired])

  if (!visible || !expireAt) return null

  const urgent = !expired && remaining <= 5 * 60 * 1000

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm tabular-nums',
        expired
          ? 'border-destructive/30 bg-destructive/10 text-destructive'
          : urgent
            ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400'
            : 'border-border bg-card text-foreground',
        className
      )}
      role="timer"
      aria-live="polite"
      aria-label={
        expired
          ? partialGrace
            ? 'Partial payment window expired'
            : 'Payment window expired'
          : partialGrace
            ? `Partial payment grace left ${formatCountdown(remaining)}`
            : `Time left to pay ${formatCountdown(remaining)}`
      }
    >
      <Clock className="h-4 w-4 shrink-0" />
      {expired ? (
        <span className="font-medium">
          {partialGrace ? 'Partial payment window expired' : 'Payment window expired'}
        </span>
      ) : (
        <>
          <span className="text-muted-foreground">
            {partialGrace ? 'Complete remaining payment within' : 'Pay within'}
          </span>
          <span className="font-semibold tracking-tight">{formatCountdown(remaining)}</span>
        </>
      )}
    </div>
  )
}
