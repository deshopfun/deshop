import type { LucideIcon } from 'lucide-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type ZoneOption<T extends string> = {
  id: T
  label: string
  icon?: LucideIcon
  accent?: 'sky' | 'violet' | 'emerald' | 'amber'
  description?: string
}

const accentRing: Record<NonNullable<ZoneOption<string>['accent']>, string> = {
  sky: 'ring-sky-500/30',
  violet: 'ring-violet-500/30',
  emerald: 'ring-emerald-500/30',
  amber: 'ring-amber-500/30',
}

const accentIcon: Record<NonNullable<ZoneOption<string>['accent']>, string> = {
  sky: 'text-sky-600',
  violet: 'text-violet-600',
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
}

type Props<T extends string> = {
  value: T
  options: readonly [ZoneOption<T>, ZoneOption<T>, ...ZoneOption<T>[]]
  onChange: (next: T) => void
  className?: string
  /** Show description under the switcher for the active option */
  showDescription?: boolean
}

/** Two-or-more zone switcher with optional side chevrons (Promote-style). */
export function ZoneSwitcher<T extends string>({
  value,
  options,
  onChange,
  className,
  showDescription = true,
}: Props<T>) {
  const index = Math.max(
    0,
    options.findIndex((o) => o.id === value)
  )
  const active = options[index] ?? options[0]
  const prev = index > 0 ? options[index - 1] : null
  const next = index < options.length - 1 ? options[index + 1] : null
  const cols =
    options.length === 2
      ? 'grid-cols-2'
      : options.length === 3
        ? 'grid-cols-3'
        : 'grid-cols-2 sm:grid-cols-4'

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-11 w-11 shrink-0 rounded-xl"
          aria-label={prev ? `Switch to ${prev.label}` : 'Previous'}
          disabled={!prev}
          onClick={() => prev && onChange(prev.id)}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        <div
          role="tablist"
          aria-label="Section"
          className={cn(
            'grid min-w-0 flex-1 gap-1 rounded-2xl border border-border bg-muted/50 p-1',
            cols
          )}
        >
          {options.map((opt) => {
            const selected = opt.id === value
            const Icon = opt.icon
            const accent = opt.accent ?? 'sky'
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onChange(opt.id)}
                className={cn(
                  'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-all sm:px-3',
                  selected
                    ? cn('bg-background text-foreground shadow-sm ring-1', accentRing[accent])
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {Icon ? (
                  <Icon className={cn('h-4 w-4 shrink-0', selected ? accentIcon[accent] : '')} />
                ) : null}
                <span className="truncate">{opt.label}</span>
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-11 w-11 shrink-0 rounded-xl"
          aria-label={next ? `Switch to ${next.label}` : 'Next'}
          disabled={!next}
          onClick={() => next && onChange(next.id)}
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {showDescription && active.description ? (
        <p className="px-0.5 text-xs text-muted-foreground">{active.description}</p>
      ) : null}
    </div>
  )
}
