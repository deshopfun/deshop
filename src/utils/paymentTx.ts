import type { TransactionType } from '@/utils/types'
import {
  FAILED_TX_STATUSES,
  SUCCESS_TX_STATUS,
  statusToStep,
} from '@/utils/paymentStatus'

/** Detected on-chain payments created by the node watcher or pasted TxID. */
export function isDetectedPaymentTx(tx: TransactionType): boolean {
  const model = tx.transaction_model
  return model === 'auto' || model === 'manual'
}

export function hasOnChainHash(tx: TransactionType): boolean {
  return !!tx.blockchain?.hash?.trim()
}

/**
 * Pick the transaction that drives the payment UI.
 * Prefer seller-confirmed → detected success → default pending session.
 */
export function pickPaymentTransaction(
  transactions: TransactionType[] | undefined | null
): TransactionType | undefined {
  const list = transactions ?? []
  if (list.length === 0) return undefined

  const selected = list.find((t) => t.select === 'true')
  if (selected) return selected

  const detectedSuccess = list.find(
    (t) =>
      isDetectedPaymentTx(t) &&
      t.transaction_status === SUCCESS_TX_STATUS &&
      hasOnChainHash(t)
  )
  if (detectedSuccess) return detectedSuccess

  const anySuccess = list.find(
    (t) => t.transaction_status === SUCCESS_TX_STATUS && hasOnChainHash(t)
  )
  if (anySuccess) return anySuccess

  const failed = list.find((t) => FAILED_TX_STATUSES.has(t.transaction_status))
  if (failed) return failed

  const pendingDefault = list.find(
    (t) => t.transaction_model === 'default' && t.blockchain?.address
  )
  if (pendingDefault) return pendingDefault

  return list.find((t) => t.blockchain?.address) ?? list[0]
}

/** Pending payment session (QR / amount), even when a detected tx also exists. */
export function pickPendingPaymentSession(
  transactions: TransactionType[] | undefined | null
): TransactionType | undefined {
  const list = transactions ?? []
  return (
    list.find((t) => t.transaction_model === 'default' && t.blockchain?.address) ??
    list.find((t) => t.blockchain?.address && !hasOnChainHash(t))
  )
}

export function listDetectedPaymentTxs(
  transactions: TransactionType[] | undefined | null
): TransactionType[] {
  return (transactions ?? [])
    .filter((t) => isDetectedPaymentTx(t) && hasOnChainHash(t))
    .slice()
    .sort((a, b) => (b.blockchain.block_timestamp || 0) - (a.blockchain.block_timestamp || 0))
}

export function paymentStepFromTransactions(
  transactions: TransactionType[] | undefined | null
): number {
  const active = pickPaymentTransaction(transactions)
  return statusToStep(active?.transaction_status)
}

/** Fiat ≈ crypto × rate using the rate locked at payment-method selection. */
export function estimateFiatFromCrypto(cryptoAmount: string, rate: string): string | null {
  const amount = Number(cryptoAmount)
  const price = Number(rate)
  if (!Number.isFinite(amount) || !Number.isFinite(price) || price <= 0) return null
  const value = amount * price
  if (!Number.isFinite(value)) return null
  return value.toFixed(2)
}
