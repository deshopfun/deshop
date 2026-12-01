import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Trash2, Loader2, AlertTriangle } from 'lucide-react'
import { useDeleteOrder } from '@/hooks/queries/useOrderActions'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'

interface Props {
  orderId: number
  /** Unpaid pending buyer delete also voids the order. */
  voidsUnpaid?: boolean
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
}

export default function DeleteOrderDialog({
  orderId,
  voidsUnpaid = false,
  openDialog,
  handleCloseDialog,
}: Props) {
  const deleteOrder = useDeleteOrder()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const onOpenChange = (open: boolean) => {
    if (!open) void handleCloseDialog()
  }

  const onSubmit = async () => {
    try {
      await deleteOrder.mutateAsync({ order_id: orderId })
      await handleCloseDialog()
      setSnackSeverity('success')
      setSnackMessage(voidsUnpaid ? 'Order cancelled and removed from your list' : 'Order removed from your list')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Could not delete order'))
      setSnackOpen(true)
    }
  }

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <div className="bg-[linear-gradient(135deg,#b91c1c,#f87171)] px-6 py-6 text-center text-white">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            <Trash2 className="h-7 w-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Delete order</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-white/85">Order #{orderId}</p>
        </div>

        <div className="space-y-3 px-6 py-4">
          <div className="flex gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-xs text-destructive">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {voidsUnpaid
                ? 'This unpaid order will be cancelled and hidden from your list. The seller will see it as voided.'
                : 'This removes the order from your manage list only. The counterparty may still see it.'}
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2 border-t border-border px-6 py-4 sm:justify-between">
          <Button
            variant="outline"
            className="h-10 flex-1 rounded-xl"
            onClick={() => onOpenChange(false)}
            disabled={deleteOrder.isPending}
          >
            Keep order
          </Button>
          <Button
            variant="destructive"
            className="h-10 flex-1 rounded-xl"
            onClick={() => void onSubmit()}
            disabled={deleteOrder.isPending}
          >
            {deleteOrder.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
