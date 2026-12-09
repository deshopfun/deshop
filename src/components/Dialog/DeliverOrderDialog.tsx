import { useEffect, useState } from 'react'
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
import { PackageCheck, Loader2 } from 'lucide-react'
import { useDeliverOrder } from '@/hooks/queries/useOrderActions'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'

interface Props {
  orderId: number
  initialNote?: string
  initialUrl?: string
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
}

export default function DeliverOrderDialog({
  orderId,
  initialNote,
  initialUrl,
  openDialog,
  handleCloseDialog,
}: Props) {
  const [note, setNote] = useState('')
  const [url, setUrl] = useState('')
  const deliverOrder = useDeliverOrder()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (openDialog) {
      setNote(initialNote || '')
      setUrl(initialUrl || '')
    }
  }, [openDialog, initialNote, initialUrl])

  const onOpenChange = (open: boolean) => {
    if (!open) {
      void handleCloseDialog()
    }
  }

  const onSubmit = async () => {
    const trimmedNote = note.trim()
    const trimmedUrl = url.trim()
    if (trimmedNote.length < 3) {
      setSnackSeverity('error')
      setSnackMessage('Please enter delivery details (at least 3 characters)')
      setSnackOpen(true)
      return
    }
    if (trimmedUrl && !trimmedUrl.startsWith('https://') && !trimmedUrl.startsWith('http://')) {
      setSnackSeverity('error')
      setSnackMessage('Delivery link must start with http:// or https://')
      setSnackOpen(true)
      return
    }
    try {
      await deliverOrder.mutateAsync({
        order_id: orderId,
        delivery_note: trimmedNote,
        delivery_url: trimmedUrl || undefined,
      })
      await handleCloseDialog()
      setSnackSeverity('success')
      setSnackMessage('Delivery details submitted — buyer notified')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Could not submit delivery'))
      setSnackOpen(true)
    }
  }

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0">
        <div className="bg-[linear-gradient(135deg,#0284c7,#38bdf8)] px-6 py-6 text-center text-white">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            <PackageCheck className="h-7 w-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Submit delivery</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-white/85">
            Attach license keys, instructions, or a download link. Recorded on the order timeline.
          </p>
        </div>

        <div className="space-y-3 px-6 py-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="delivery-note">
              Delivery note / keys / instructions <span className="text-red-500">*</span>
            </label>
            <Textarea
              id="delivery-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Paste license key, account info, or access instructions…"
              className="min-h-28 rounded-xl"
              maxLength={4000}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="delivery-url">
              Download / access link (optional)
            </label>
            <Input
              id="delivery-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="rounded-xl text-sm"
              maxLength={1024}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 border-t border-border px-6 py-4 sm:justify-between">
          <Button
            variant="outline"
            className="h-10 flex-1 rounded-xl"
            onClick={() => onOpenChange(false)}
            disabled={deliverOrder.isPending}
          >
            Cancel
          </Button>
          <Button
            className="h-10 flex-1 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
            onClick={() => void onSubmit()}
            disabled={deliverOrder.isPending}
          >
            {deliverOrder.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Submit delivery'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
