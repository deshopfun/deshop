import { ORDER_PAYMENT_TIMEOUT_MS } from '@/packages/constants/market'
import type { OrderType } from '@/utils/types'

/** Resolve payment deadline ms from order fields (API) with local fallback. */
export function getPaymentExpireAt(order: Pick<OrderType, 'create_time' | 'payment_expire_time' | 'payment_timeout_ms'>): number {
  if (order.payment_expire_time && order.payment_expire_time > 0) {
    return order.payment_expire_time
  }
  const windowMs =
    order.payment_timeout_ms && order.payment_timeout_ms > 0
      ? order.payment_timeout_ms
      : ORDER_PAYMENT_TIMEOUT_MS
  return Number(order.create_time || 0) + windowMs
}

export function formatCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000))
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
