import type { OrderType } from '@/utils/types'

export type OrderProgress = {
  paymentDone: boolean
  /** Kept for API compatibility; digital orders auto-confirm after payment. */
  receiptDone: boolean
  orderDone: boolean
  /** 0 payment → 1 seller confirm → 2 complete (digital-only, no shipping step) */
  activeStep: number
}

/**
 * Digital-only milestones: Payment → Seller completes order.
 * shipping_confirmed is auto-set after payment on the server.
 */
export function deriveOrderProgress(
  order: Pick<OrderType, 'payment_confirmed' | 'shipping_confirmed' | 'confirmed'>
): OrderProgress {
  const paymentDone = order.payment_confirmed === 'true'
  const receiptDone = paymentDone && order.shipping_confirmed === 'true'
  const orderDone = receiptDone && order.confirmed === 'true'

  let activeStep = 0
  if (paymentDone) activeStep = 1
  if (orderDone) activeStep = 2

  return { paymentDone, receiptDone, orderDone, activeStep }
}
