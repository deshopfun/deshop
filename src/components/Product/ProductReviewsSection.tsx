import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { RatingType } from '@/utils/types'
import { Star } from 'lucide-react'
import { RatingBar, histogramFromRatings } from './ProductDetailParts'
import SectionEditButton from './SectionEditButton'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'

type Props = {
  ratings: RatingType[]
  avgRating: string | number
  ratingCount?: number
  histogram?: number[]
  onViewAll: () => void
}

function formatReviewDate(ms: number) {
  if (!ms) return ''
  return new Date(ms).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function ProductReviewsSection({
  ratings,
  avgRating,
  ratingCount,
  histogram,
  onViewAll,
}: Props) {
  const total = Number(ratingCount ?? ratings.length) || 0
  if (total <= 0 && ratings.length === 0) return null

  const hist =
    Array.isArray(histogram) && histogram.length === 5 ? histogram : histogramFromRatings(ratings)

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
          <span className="mt-1 text-xs text-muted-foreground">
            {total} review{total !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="flex max-w-md flex-1 flex-col gap-1.5">
          {[5, 4, 3, 2, 1].map((s) => (
            <RatingBar key={s} star={s} count={hist[s - 1] || 0} total={total} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ratings.slice(0, 4).map((item, i) => (
          <div
            key={item.rating_id || `${item.username}-${i}`}
            className="flex flex-col gap-1.5 rounded-xl border border-border bg-muted/40 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-foreground">
                {item.username || 'Buyer'}
              </span>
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
            <div className="flex flex-wrap items-center gap-1.5">
              {item.create_time ? (
                <span className="text-[11px] text-muted-foreground">
                  {formatReviewDate(Number(item.create_time))}
                </span>
              ) : null}
              {item.product_option ? (
                <Badge variant="outline" className="rounded-md text-[10px] font-normal">
                  {item.product_option}
                </Badge>
              ) : null}
            </div>
            {item.image ? (
              <div className="relative mt-0.5 h-16 w-16 overflow-hidden rounded-lg border border-border">
                <RemoteImage
                  src={GetAbosolutePathByRelative(item.image)}
                  alt="review"
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </div>
            ) : null}
            {item.body ? (
              <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}
