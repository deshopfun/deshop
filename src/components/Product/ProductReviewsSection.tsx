import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { RatingType } from '@/utils/types'
import { Star } from 'lucide-react'
import { RatingBar } from './ProductDetailParts'
import SectionEditButton from './SectionEditButton'

type Props = {
  ratings: RatingType[]
  avgRating: string | number
  onViewAll: () => void
}

export default function ProductReviewsSection({ ratings, avgRating, onViewAll }: Props) {
  if (!ratings.length) return null

  return (
    <section
      id="reviews"
      className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Ratings & Reviews</h2>
        <div className="flex items-center gap-2">
          <SectionEditButton target="rating" label="Manage" />
          <Button variant="outline" size="sm" className="rounded-xl" onClick={onViewAll}>
            View all
          </Button>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-8 sm:flex-row">
        <div className="flex shrink-0 flex-col items-center sm:items-start">
          <span className="text-5xl font-bold leading-none tracking-tight text-foreground">
            {avgRating}
          </span>
          <div className="mt-2 flex">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={cn(
                  'h-4 w-4',
                  s <= Math.round(Number(avgRating))
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-muted-foreground/30 fill-muted-foreground/30'
                )}
              />
            ))}
          </div>
          <span className="mt-1 text-xs text-muted-foreground">{ratings.length} reviews</span>
        </div>
        <div className="flex max-w-md flex-1 flex-col gap-1.5">
          {[5, 4, 3, 2, 1].map((s) => (
            <RatingBar key={s} star={s} ratings={ratings} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ratings.slice(0, 4).map((item, i) => (
          <div
            key={`${item.username}-${i}`}
            className="flex flex-col gap-1.5 rounded-xl border border-border bg-muted/40 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-foreground">{item.username}</span>
              <div className="flex shrink-0">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={cn(
                      'h-3 w-3',
                      s <= item.number
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-muted-foreground/30 fill-muted-foreground/30'
                    )}
                  />
                ))}
              </div>
            </div>
            {item.body && (
              <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
