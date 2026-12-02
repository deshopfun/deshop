import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { AlertTriangle } from 'lucide-react'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentLabel?: string
  nextLabel?: string
  hasDetectedPayment: boolean
  confirming?: boolean
  onConfirm: () => void
}

export default function ChangeMethodDialog({
  open,
  onOpenChange,
  currentLabel,
  nextLabel,
  hasDetectedPayment,
  confirming,
  onConfirm,
}: Props) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md rounded-2xl">
        <AlertDialogHeader>
          <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <AlertDialogTitle>
            {hasDetectedPayment ? 'Payment already matched' : 'Switch payment method?'}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm text-muted-foreground">
              {currentLabel ? (
                <p>
                  Current method:{' '}
                  <span className="font-medium text-foreground">{currentLabel}</span>
                </p>
              ) : null}
              {nextLabel ? (
                <p>
                  Switching to:{' '}
                  <span className="font-medium text-foreground">{nextLabel}</span>
                </p>
              ) : null}
              {hasDetectedPayment ? (
                <>
                  <p>
                    An on-chain transfer is already matched to this order. Switching methods will
                    not cancel that payment and can make settlement confusing.
                  </p>
                  <p className="font-medium text-amber-700 dark:text-amber-400">
                    Only continue if you are sure you still need a different deposit address.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    A new deposit address and locked exchange rate will be generated. Do not send
                    funds to the previous address after switching.
                  </p>
                  <p>If you already paid with the current method, stay on it and wait for detection.</p>
                </>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-xl" disabled={confirming}>
            Keep current
          </AlertDialogCancel>
          <AlertDialogAction
            className="rounded-xl bg-sky-500 hover:bg-sky-600"
            disabled={confirming}
            onClick={(e) => {
              e.preventDefault()
              onConfirm()
            }}
          >
            {confirming ? 'Switching…' : 'Switch method'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
