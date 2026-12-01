import { FAILED_STEP } from '@/hooks/queries/useOrder'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export const PAYMENT_STEPS = [
  'Choose method',
  'Awaiting payment',
  'Confirming',
  'Complete',
] as const

export default function PaymentStepper({ activeStep }: { activeStep: number }) {
  const failed = activeStep === FAILED_STEP

  return (
    <div className="mb-8 overflow-x-auto pb-1">
      <ol className="mx-auto flex min-w-max items-center justify-center gap-0 sm:min-w-0">
        {PAYMENT_STEPS.map((label, index) => {
          const done = !failed && activeStep > index
          const current = !failed && activeStep === index
          const isLast = index === PAYMENT_STEPS.length - 1

          return (
            <li key={label} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5 px-1 sm:px-2">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors',
                    failed && 'border-destructive/40 text-destructive',
                    done && 'border-sky-500 bg-sky-500 text-white',
                    current && 'border-sky-500 bg-sky-500 text-white ring-4 ring-sky-500/20',
                    !failed && !done && !current && 'border-border bg-card text-muted-foreground'
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                <span
                  className={cn(
                    'hidden max-w-[5.5rem] text-center text-[11px] leading-tight sm:block',
                    current || done ? 'font-medium text-foreground' : 'text-muted-foreground',
                    failed && 'text-destructive/80'
                  )}
                >
                  {label}
                </span>
              </div>
              {!isLast && (
                <div
                  className={cn(
                    'mb-5 hidden h-px w-8 sm:mb-5 sm:block sm:w-10 md:w-14',
                    done ? 'bg-sky-500' : 'bg-border'
                  )}
                  aria-hidden
                />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
