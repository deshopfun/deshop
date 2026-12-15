import { Loader2, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useAIProductSummary } from '@/hooks/queries/useAI'
import { cn } from '@/lib/utils'

type Props = {
  productId?: number
  className?: string
}

const ProductAISummary = ({ productId, className }: Props) => {
  const query = useAIProductSummary(productId, Boolean(productId))
  const data = query.data

  if (query.isLoading || query.isFetching) {
    return (
      <div
        className={cn(
          'flex items-center gap-2 rounded-xl border border-border bg-muted/20 px-3.5 py-3 text-sm text-muted-foreground',
          className
        )}
      >
        <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
        Generating AI overview…
      </div>
    )
  }

  if (!data?.overview?.trim()) return null

  const pros = data.pros?.filter(Boolean) ?? []
  const cons = data.cons?.filter(Boolean) ?? []

  return (
    <section
      className={cn(
        'rounded-xl border border-sky-500/20 bg-sky-500/[0.04] p-3.5 sm:p-4',
        className
      )}
    >
      <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
        <Sparkles className="h-3.5 w-3.5" />
        AI overview
        {data.mode ? (
          <span className="font-normal normal-case tracking-normal text-muted-foreground">
            · {data.mode}
          </span>
        ) : null}
      </div>

      <p className="text-sm leading-relaxed text-foreground">{data.overview}</p>

      {(pros.length > 0 || cons.length > 0) && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {pros.length > 0 ? (
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <ThumbsUp className="h-3 w-3 text-emerald-600" />
                Strengths
              </p>
              <ul className="mt-1.5 space-y-1 text-sm text-muted-foreground">
                {pros.map((item) => (
                  <li key={item} className="leading-snug">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {cons.length > 0 ? (
            <div>
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <ThumbsDown className="h-3 w-3 text-amber-600" />
                Watch outs
              </p>
              <ul className="mt-1.5 space-y-1 text-sm text-muted-foreground">
                {cons.map((item) => (
                  <li key={item} className="leading-snug">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}

      {data.value_note?.trim() ? (
        <p className="mt-3 border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground/80">Value · </span>
          {data.value_note}
        </p>
      ) : null}

      {data.best_for?.trim() ? (
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground/80">Best for · </span>
          {data.best_for}
        </p>
      ) : null}
    </section>
  )
}

export default ProductAISummary
