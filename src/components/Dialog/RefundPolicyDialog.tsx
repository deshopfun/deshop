import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  ShieldCheck,
  Wallet,
  MessageCircle,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

interface DialogType {
  openDialog: boolean
  setOpenDialog: (value: boolean) => void
}

const policies = [
  {
    icon: Wallet,
    title: 'Non-custodial settlement',
    desc: 'Payments go wallet-to-wallet. DeShop never holds your funds, so refunds cannot be issued by the platform.',
    accent: 'bg-sky-500/10 text-sky-600',
  },
  {
    icon: RotateCcw,
    title: 'Seller-handled refunds',
    desc: 'Digital goods are generally final sale. If a refund is agreed, the seller confirms it from Manage — there is no carrier return.',
    accent: 'bg-emerald-500/10 text-emerald-600',
  },
  {
    icon: MessageCircle,
    title: 'Talk to the seller first',
    desc: 'Open chat on the product or order page before disputing. Most issues (wrong file, access, delivery delay) are resolved directly with the seller.',
    accent: 'bg-violet-500/10 text-violet-600',
  },
  {
    icon: AlertTriangle,
    title: 'Request window',
    desc: 'Ask for a refund promptly after payment if something is wrong. Delayed requests are harder to verify for digital delivery.',
    accent: 'bg-amber-500/10 text-amber-600',
  },
]

export default function RefundPolicyDialog({ openDialog, setOpenDialog }: DialogType) {
  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl border-border p-0 sm:max-w-lg">
        <div className="relative overflow-hidden bg-gradient-to-br from-sky-600 via-sky-500 to-cyan-500 px-6 pb-6 pt-7 text-center text-white">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-8 -left-6 h-28 w-28 rounded-full bg-white/10" />
          <div className="relative mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight text-white">
              Refund Policy
            </DialogTitle>
          </DialogHeader>
          <p className="relative mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/85">
            DeShop is digital-only and non-custodial. Read how refunds work before you pay.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 px-5 py-5 sm:px-6">
          {policies.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl border border-border/80 bg-card px-3.5 py-3"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.accent}`}
              >
                <item.icon className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 pb-3 sm:px-6">
          <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/20 bg-sky-500/5 px-3.5 py-3 text-xs leading-relaxed text-sky-800 dark:text-sky-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>
              Tip: review the listing and ask the seller about delivery and refunds before checkout.
              After payment, use <span className="font-medium">Request refund</span> on the order if
              needed.
            </span>
          </div>
        </div>

        <div className="px-5 pb-6 pt-2 sm:px-6">
          <Button
            className="h-11 w-full rounded-xl bg-sky-500 font-semibold text-white hover:bg-sky-600"
            onClick={() => setOpenDialog(false)}
          >
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
