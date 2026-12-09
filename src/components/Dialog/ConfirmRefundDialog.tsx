import { useState } from 'react'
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
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
}

export default function ConfirmRefundDialog({
  orderId,
  cancelReason,
  refundStatus,
  openDialog,
  handleCloseDialog,
}: Props) {
  const [mode, setMode] = useState<'approve' | 'decline'>('approve')
  const [txHash, setTxHash] = useState('')
  const [note, setNote] = useState('')
  const confirmRefund = useConfirmRefund()
  const declineRefund = useDeclineRefund()
  const pending = confirmRefund.isPending || declineRefund.isPending

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const onOpenChange = (open: boolean) => {
    if (!open) {
      setMode('approve')
      setTxHash('')
      setNote('')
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
        await confirmRefund.mutateAsync({
          order_id: orderId,
          tx_hash: txHash.trim() || undefined,
          note: note.trim() || undefined,
        })
        setSnackSeverity('success')
        setSnackMessage('Order marked as refunded')
      }
      setTxHash('')
      setNote('')
      setMode('approve')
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
              : 'Mark this order refunded after you settle funds with the buyer.'}
          </p>
        </div>

        <div className="space-y-3 px-6 py-4">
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
              <div className="flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs text-amber-800">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Confirm only after the crypto refund is sent. Including the transaction hash gives
                  the buyer verifiable proof.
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
            ) : (
              'Mark refunded'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
