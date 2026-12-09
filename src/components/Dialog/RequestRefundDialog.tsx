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
import { useRequestRefund } from '@/hooks/queries/useOrderActions'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'

const REASON_TYPES = [
  { value: 'not_delivered', label: 'Not delivered' },
  { value: 'not_as_described', label: 'Not as described' },
  { value: 'duplicate_payment', label: 'Duplicate payment' },
  { value: 'other', label: 'Other' },
] as const

interface Props {
  orderId: number
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
}

export default function RequestRefundDialog({
  orderId,
  openDialog,
  handleCloseDialog,
}: Props) {
  const [reasonType, setReasonType] = useState<string>('not_delivered')
  const [reason, setReason] = useState('')
  const requestRefund = useRequestRefund()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const onOpenChange = (open: boolean) => {
    if (!open) {
      setReason('')
      setReasonType('not_delivered')
      void handleCloseDialog()
    }
  }

  const onSubmit = async () => {
    const text = reason.trim()
    if (text.length < 3) {
      setSnackSeverity('error')
      setSnackMessage('Please describe why you need a refund (at least 3 characters)')
      setSnackOpen(true)
      return
    }
    try {
      await requestRefund.mutateAsync({
        order_id: orderId,
        reason_type: reasonType,
        reason: text,
      })
      setReason('')
      setReasonType('not_delivered')
      await handleCloseDialog()
      setSnackSeverity('success')
      setSnackMessage('Refund request sent to the seller')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Could not submit refund request'))
      setSnackOpen(true)
    }
  }

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <div className="bg-[linear-gradient(135deg,#ea580c,#fbbf24)] px-6 py-6 text-center text-white">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            <RotateCcw className="h-7 w-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Request refund</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-white/85">
            DeShop does not hold funds — the seller settles any refund off-chain.
          </p>
        </div>

        <div className="space-y-3 px-6 py-4">
          <div className="flex gap-2 rounded-xl border border-sky-500/20 bg-sky-500/5 px-3 py-2.5 text-xs text-sky-800">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Your request creates a refund ticket on this order and notifies the seller. You can
              track their response and refund proof here.
            </span>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-medium">Reason category</p>
            <div className="grid grid-cols-2 gap-2">
              {REASON_TYPES.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setReasonType(opt.value)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    reasonType === opt.value
                      ? 'border-orange-500 bg-orange-500/10 text-orange-700'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="refund-reason">
              Details
            </label>
            <Textarea
              id="refund-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe the issue and include your refund wallet address if needed…"
              className="min-h-24 rounded-xl"
              maxLength={1000}
            />
            <p className="mt-1 text-right text-[11px] text-muted-foreground">{reason.length}/1000</p>
          </div>
        </div>

        <DialogFooter className="gap-2 border-t border-border px-6 py-4 sm:justify-between">
          <Button
            variant="outline"
            className="h-10 flex-1 rounded-xl"
            onClick={() => onOpenChange(false)}
            disabled={requestRefund.isPending}
          >
            Cancel
          </Button>
          <Button
            className="h-10 flex-1 rounded-xl bg-orange-500 text-white hover:bg-orange-600"
            onClick={() => void onSubmit()}
            disabled={requestRefund.isPending}
          >
            {requestRefund.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Submit request'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
