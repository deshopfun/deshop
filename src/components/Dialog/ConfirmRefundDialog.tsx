import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { RotateCcw, Loader2, Info } from 'lucide-react'
import { useConfirmRefund } from '@/hooks/queries/useOrderActions'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'

interface Props {
  orderId: number
  cancelReason?: string
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
}

export default function ConfirmRefundDialog({
  orderId,
  cancelReason,
  openDialog,
  handleCloseDialog,
}: Props) {
  const [note, setNote] = useState('')
  const confirmRefund = useConfirmRefund()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const onOpenChange = (open: boolean) => {
    if (!open) {
      setNote('')
      void handleCloseDialog()
    }
  }

  const onSubmit = async () => {
    try {
      await confirmRefund.mutateAsync({ order_id: orderId, note: note.trim() })
      setNote('')
      await handleCloseDialog()
      setSnackSeverity('success')
      setSnackMessage('Order marked as refunded')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Could not confirm refund'))
      setSnackOpen(true)
    }
  }

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <div className="bg-[linear-gradient(135deg,#059669,#34d399)] px-6 py-6 text-center text-white">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            <RotateCcw className="h-7 w-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Confirm refund</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-white/85">
            Mark this order refunded after you settle funds with the buyer.
          </p>
        </div>

        <div className="space-y-3 px-6 py-4">
          {cancelReason ? (
            <div className="rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Buyer reason
              </p>
              <p className="mt-1 whitespace-pre-wrap text-foreground">{cancelReason}</p>
            </div>
          ) : null}
          <div className="flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 text-xs text-amber-800">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Confirm only after the crypto refund is sent. DeShop cannot reverse on-chain
              transfers for you.
            </span>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="refund-note">
              Note (optional)
            </label>
            <Textarea
              id="refund-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tx hash or settlement note…"
              className="min-h-20 rounded-xl"
              maxLength={1000}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 border-t border-border px-6 py-4 sm:justify-between">
          <Button
            variant="outline"
            className="h-10 flex-1 rounded-xl"
            onClick={() => onOpenChange(false)}
            disabled={confirmRefund.isPending}
          >
            Cancel
          </Button>
          <Button
            className="h-10 flex-1 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600"
            onClick={() => void onSubmit()}
            disabled={confirmRefund.isPending}
          >
            {confirmRefund.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Mark refunded'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
