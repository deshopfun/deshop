import type { OrderType } from '@/utils/types'

export type OrderProgress = {
  paymentDone: boolean
  delivered: boolean
  /** Kept for API compatibility; digital orders auto-confirm after payment. */
  receiptDone: boolean
  orderDone: boolean
  /** 0 payment → 1 seller delivery → 2 buyer receipt → 3 complete */
  activeStep: number
}

/**
 * Digital order milestones: Payment → Delivery → Receipt → Complete.
 */
export function deriveOrderProgress(
  order: Pick<OrderType, 'payment_confirmed' | 'shipping_confirmed' | 'confirmed' | 'delivered_at'>
): OrderProgress {
  const paymentDone = order.payment_confirmed === 'true'
  const delivered = paymentDone && !!order.delivered_at
  const receiptDone = paymentDone && order.shipping_confirmed === 'true'
  const orderDone = receiptDone && order.confirmed === 'true'

  let activeStep = 0
  if (paymentDone) activeStep = 1
  if (delivered) activeStep = 2
  if (orderDone) activeStep = 3

  return { paymentDone, delivered, receiptDone, orderDone, activeStep }
}
