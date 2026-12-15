import { useEffect, useMemo, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { RotateCcw, Loader2, Info } from 'lucide-react'
import { useConfirmRefund, useDeclineRefund } from '@/hooks/queries/useOrderActions'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'

interface Props {
  orderId: number
  cancelReason?: string
  refundStatus?: string
  refundAmount?: string
  totalPrice?: string
  currency?: string
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
}

function parseAmount(raw?: string): number {
  const n = Number(String(raw ?? '').trim())
  return Number.isFinite(n) && n > 0 ? n : 0
}

export default function ConfirmRefundDialog({
  orderId,
  cancelReason,
  refundStatus,
  refundAmount,
  totalPrice,
  currency,
  openDialog,
  handleCloseDialog,
}: Props) {
  const alreadyRefunded = parseAmount(refundAmount)
  const total = parseAmount(totalPrice)
  const remaining =
    total > 0 ? Math.max(0, Math.round((total - alreadyRefunded) * 100) / 100) : 0
  const [mode, setMode] = useState<'approve' | 'decline'>('approve')
  const [txHash, setTxHash] = useState('')
  const [note, setNote] = useState('')
  const [partial, setPartial] = useState(false)
  const [amount, setAmount] = useState('')
  const confirmRefund = useConfirmRefund()
  const declineRefund = useDeclineRefund()
  const pending = confirmRefund.isPending || declineRefund.isPending

  const currencyLabel = useMemo(() => (currency ? ` ${currency}` : ''), [currency])

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (!openDialog) return
    setMode('approve')
    setTxHash('')
    setNote('')
    setPartial(alreadyRefunded > 0)
    setAmount('')
  }, [openDialog, orderId, alreadyRefunded])

  const onOpenChange = (open: boolean) => {
    if (!open) {
      void handleCloseDialog()
    }
  }

  const onSubmit = async () => {
    try {
      if (mode === 'decline') {
        const trimmed = note.trim()
        if (trimmed.length < 3) {
          setSnackSeverity('error')
          setSnackMessage('Please provide a reason for declining (at least 3 characters)')
          setSnackOpen(true)
          return
        }
        await declineRefund.mutateAsync({ order_id: orderId, note: trimmed })
        setSnackSeverity('success')
        setSnackMessage('Refund request declined')
      } else {
        if (partial && !amount.trim()) {
          setSnackSeverity('error')
          setSnackMessage('Enter the partial refund amount')
          setSnackOpen(true)
          return
        }
        if (partial && remaining > 0 && Number(amount) > remaining) {
          setSnackSeverity('error')
          setSnackMessage(`Amount cannot exceed remaining${currencyLabel} ${remaining}`)
          setSnackOpen(true)
          return
        }
        await confirmRefund.mutateAsync({
          order_id: orderId,
          tx_hash: txHash.trim() || undefined,
          note: note.trim() || undefined,
          partial,
          amount: amount.trim() || undefined,
        })
        setSnackSeverity('success')
        setSnackMessage(
          partial
            ? 'Partial refund recorded — amounts accumulate on the order'
            : 'Order marked as refunded'
        )
      }
      await handleCloseDialog()
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Could not process refund'))
      setSnackOpen(true)
    }
  }

  const canDecline = refundStatus === 'requested'

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <div
          className={`px-6 py-6 text-center text-white ${
            mode === 'decline'
              ? 'bg-[linear-gradient(135deg,#dc2626,#f97316)]'
              : 'bg-[linear-gradient(135deg,#059669,#34d399)]'
          }`}
        >
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            <RotateCcw className="h-7 w-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">
              {mode === 'decline' ? 'Decline refund' : 'Confirm refund'}
            </DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-white/85">
            {mode === 'decline'
              ? 'Explain to the buyer why this refund request cannot be approved.'
              : canDecline
                ? 'Approve the buyer’s request after you settle funds on-chain.'
                : 'Proactive refund: mark the order refunded after you settle funds with the buyer (no open request required).'}
          </p>
        </div>

        <div className="space-y-3 px-6 py-4">
          {!canDecline && mode === 'approve' ? (
            <div className="flex gap-2 rounded-xl border border-sky-500/20 bg-sky-500/5 px-3 py-2.5 text-xs text-sky-900 dark:text-sky-100">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                There is no pending buyer refund request. Use this only when you already sent (or will
                send) a wallet refund and want the order marked refunded for both sides.
              </span>
            </div>
          ) : null}
          {canDecline && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('approve')}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'approve'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700'
                    : 'border-border text-muted-foreground hover:bg-muted/50'
                }`}
              >
                Approve &amp; record proof
              </button>
              <button
                type="button"
                onClick={() => setMode('decline')}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'decline'
                    ? 'border-red-500 bg-red-500/10 text-red-700'
                    : 'border-border text-muted-foreground hover:bg-muted/50'
                }`}
              >
                Decline request
              </button>
            </div>
          )}

          {cancelReason ? (
            <div className="rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Buyer reason
              </p>
              <p className="mt-1 whitespace-pre-wrap text-foreground">{cancelReason}</p>
            </div>
          ) : null}

          {mode === 'approve' ? (
            <>
              {alreadyRefunded > 0 || total > 0 ? (
                <div className="rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
                  {alreadyRefunded > 0 ? (
                    <p>
                      Already refunded:{' '}
                      <span className="font-semibold tabular-nums text-foreground">
                        {alreadyRefunded}
                        {currencyLabel}
                      </span>
                    </p>
                  ) : null}
                  {remaining > 0 ? (
                    <p className={alreadyRefunded > 0 ? 'mt-1' : undefined}>
                      Remaining refundable:{' '}
                      <span className="font-semibold tabular-nums text-foreground">
                        {remaining}
                        {currencyLabel}
                      </span>
                    </p>
                  ) : null}
                </div>
              ) : null}
              <div className="flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs text-amber-800">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Confirm only after the crypto refund is sent. Including the transaction hash gives
                  the buyer verifiable proof. Multiple partial refunds accumulate on the order.
                </span>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="refund-tx-hash">
                  Refund TxID / LN proof (recommended)
                </label>
                <Input
                  id="refund-tx-hash"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder="On-chain tx hash or Lightning payment preimage"
                  className="rounded-xl font-mono text-xs"
                  maxLength={255}
                />
              </div>
              <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2.5 text-xs">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={partial}
                  onChange={(e) => setPartial(e.target.checked)}
                />
                <span>
                  <span className="font-semibold text-foreground">Partial refund only</span>
                  <span className="mt-0.5 block text-muted-foreground">
                    Adds this amount to any previous partial refunds. Leave unchecked to settle the
                    remaining balance and close the order as fully refunded.
                  </span>
                </span>
              </label>
              {partial ? (
                <div>
                  <label className="mb-1.5 block text-sm font-medium" htmlFor="refund-amount">
                    This refund amount <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="refund-amount"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder={remaining > 0 ? `up to ${remaining}` : 'e.g. 12.50'}
                    className="rounded-xl tabular-nums"
                    maxLength={64}
                  />
                </div>
              ) : null}
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="refund-note">
                  Settlement note (optional)
                </label>
                <Textarea
                  id="refund-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Any note for the buyer…"
                  className="min-h-20 rounded-xl"
                  maxLength={1000}
                />
              </div>
            </>
          ) : (
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="decline-note">
                Reason for declining <span className="text-red-500">*</span>
              </label>
              <Textarea
                id="decline-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Explain why the refund is declined (e.g. digital item already delivered & used)…"
                className="min-h-24 rounded-xl"
                maxLength={1000}
              />
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 border-t border-border px-6 py-4 sm:justify-between">
          <Button
            variant="outline"
            className="h-10 flex-1 rounded-xl"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            className={`h-10 flex-1 rounded-xl text-white ${
              mode === 'decline'
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-emerald-500 hover:bg-emerald-600'
            }`}
            onClick={() => void onSubmit()}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'decline' ? (
              'Decline refund'
            ) : partial ? (
              'Record partial refund'
            ) : (
              'Mark refunded'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
