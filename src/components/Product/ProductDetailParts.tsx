import type { RatingType } from '@/utils/types'

export const NAV_STICKY_TOP = 70

export const RatingBar = ({
  star,
  count,
  total,
}: {
  star: number
  count: number
  total: number
}) => {
  const percent = total > 0 ? (count / total) * 100 : 0
  return (
    <div className="flex items-center gap-2">
      <span className="w-3 text-xs tabular-nums text-muted-foreground">{star}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-amber-400 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="w-5 text-right text-xs tabular-nums text-muted-foreground">{count}</span>
    </div>
  )
}

/** Fallback when only a ratings array is available (no server histogram). */
export function histogramFromRatings(ratings: RatingType[]): number[] {
  const hist = [0, 0, 0, 0, 0]
  for (const r of ratings) {
    const n = Number(r.number)
    if (n >= 1 && n <= 5) hist[n - 1] += 1
  }
  return hist
}

export const PriceRow = ({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'default',
}: {
  icon?: React.ComponentType<{ className?: string }>
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'muted' | 'discount' | 'total'
}) => (
  <div className="flex items-start justify-between gap-3 py-2">
    <div className="min-w-0">
      <div
        className={
          tone === 'total'
            ? 'flex items-center gap-2 text-sm font-semibold text-foreground'
            : 'flex items-center gap-2 text-sm text-muted-foreground'
        }
      >
        {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" /> : null}
        {label}
      </div>
      {hint ? <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground/80">{hint}</p> : null}
    </div>
    <span
      className={
        tone === 'discount'
          ? 'shrink-0 text-sm font-medium tabular-nums text-emerald-600'
          : tone === 'muted'
            ? 'shrink-0 text-sm tabular-nums text-muted-foreground'
            : tone === 'total'
              ? 'shrink-0 text-base font-bold tabular-nums text-sky-600'
              : 'shrink-0 text-sm font-medium tabular-nums text-foreground'
      }
    >
      {value}
    </span>
  </div>
)
