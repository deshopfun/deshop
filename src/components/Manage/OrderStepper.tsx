import { cn } from '@/lib/utils'
import { CheckCircle2 } from 'lucide-react'

const steps = [
  'Waiting for payment',
  'Waiting for receipt confirm',
  'Waiting for order confirm',
  'Order complete',
]

export default function OrderStepper({ activeStep }: { activeStep: number }) {
  return (
    <div className="flex w-full items-center">
      {steps.map((label, i) => (
        <div key={label} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <div
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors',
                i < activeStep
                  ? 'bg-sky-500 text-white'
                  : i === activeStep
                    ? 'bg-sky-500 text-white ring-4 ring-sky-500/20'
                    : 'bg-muted text-muted-foreground'
              )}
            >
              {i < activeStep ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={cn(
                'max-w-20 text-center text-xs leading-tight',
                i <= activeStep ? 'font-medium text-sky-600' : 'text-muted-foreground'
              )}
            >
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={cn(
                'mx-2 mb-5 h-0.5 flex-1 transition-colors',
                i < activeStep ? 'bg-sky-500' : 'bg-border'
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}