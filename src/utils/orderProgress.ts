import type { OrderType } from '@/utils/types'

export type OrderProgress = {
  paymentDone: boolean
  receiptDone: boolean
  orderDone: boolean
  /** 0 payment → 1 receipt → 2 seller confirm → 3 complete */
  activeStep: number
}

/**
 * Progressive order milestones: Payment → Receipt → Order completed.
 * Later steps cannot appear complete until earlier ones are done
 * (guards against virtual orders that pre-set shipping_confirmed).
 */
export function deriveOrderProgress(
  order: Pick<OrderType, 'payment_confirmed' | 'shipping_confirmed' | 'confirmed'>
): OrderProgress {
  const paymentDone = order.payment_confirmed === 'true'
  const receiptDone = paymentDone && order.shipping_confirmed === 'true'
  const orderDone = receiptDone && order.confirmed === 'true'

  let activeStep = 0
  if (paymentDone) activeStep = 1
  if (receiptDone) activeStep = 2
  if (orderDone) activeStep = 3

  return { paymentDone, receiptDone, orderDone, activeStep }
}
