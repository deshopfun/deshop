import Link from 'next/link'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export type OrderFlowStep = 'cart' | 'checkout' | 'payment' | 'order'

const STEPS: { id: OrderFlowStep; label: string; href?: string }[] = [
  { id: 'cart', label: 'Cart', href: '/cart' },
  { id: 'checkout', label: 'Checkout' },
  { id: 'payment', label: 'Payment' },
  { id: 'order', label: 'Order' },
]

const ORDER: OrderFlowStep[] = ['cart', 'checkout', 'payment', 'order']

type Props = {
  current: OrderFlowStep
  className?: string
}

export default function OrderFlowStepper({ current, className }: Props) {
  const currentIdx = ORDER.indexOf(current)

  return (
    <nav
      aria-label="Order progress"
      className={cn('mb-6 overflow-x-auto pb-1', className)}
    >
      <ol className="flex min-w-max items-center justify-center gap-0 sm:min-w-0">
        {STEPS.map((step, index) => {
          const done = index < currentIdx
          const active = index === currentIdx
          const isLast = index === STEPS.length - 1
          const content = (
            <>
              <span
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-semibold transition-colors',
                  done && 'border-sky-500 bg-sky-500 text-white',
                  active && 'border-sky-500 bg-sky-500 text-white ring-4 ring-sky-500/20',
                  !done && !active && 'border-border bg-card text-muted-foreground'
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  'text-xs font-medium',
                  active || done ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
            </>
          )

          return (
            <li key={step.id} className="flex items-center">
              <div className="flex items-center gap-2 px-1.5 sm:px-2">
                {step.href && done ? (
                  <Link
                    href={step.href}
                    className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-center gap-2">{content}</div>
                )}
              </div>
              {!isLast && (
                <div
                  className={cn('mx-1 h-px w-6 sm:mx-2 sm:w-10', done ? 'bg-sky-500' : 'bg-border')}
                  aria-hidden
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
