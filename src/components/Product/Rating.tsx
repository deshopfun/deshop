import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useProductRatings } from '@/hooks/queries/useProductRating'
import { Star, StarIcon, MessageSquareText, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { SORT_BY_TYPE } from '@/packages/constants'
import { RatingBar } from './ProductDetailParts'

interface Props {
  productId: number
}

const SORT_OPTIONS = [
  { id: SORT_BY_TYPE.NEWEST, label: 'Newest' },
  { id: SORT_BY_TYPE.OLDEST, label: 'Oldest' },
  { id: SORT_BY_TYPE.RATING_HIGH_LOW, label: 'Highest' },
  { id: SORT_BY_TYPE.RATING_LOW_HIGH, label: 'Lowest' },
  { id: SORT_BY_TYPE.MOST_RELEVABT, label: 'Most relevant' },
]

export default function ProductRating({ productId }: Props) {
  const [sortBy, setSortBy] = useState(SORT_BY_TYPE.NEWEST)
  const [ratingFilter, setRatingFilter] = useState('all')
  const [page, setPage] = useState(1)
  const pageSize = 20
  const ratingsQuery = useProductRatings(
    productId,
    sortBy,
    ratingFilter,
    !!productId,
    page,
    pageSize
  )
  const list = ratingsQuery.data
  const ratings = list?.items ?? []
  const avg = list?.average || '0.0'
  const total = Number(list?.total || 0)
  const hist = list?.histogram || [0, 0, 0, 0, 0]
  // Overall review count from histogram (unfiltered); fall back to filtered total.
  const overallCount = hist.reduce((a, b) => a + Number(b || 0), 0) || total
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div id="edit-rating" className="flex flex-col gap-4 py-4">
      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col gap-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50">
                <StarIcon className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <h3 className="font-semibold">Product ratings</h3>
                <p className="text-xs text-muted-foreground">
                  Reviews come from buyers after order completion — not self-posted here.
                </p>
              </div>
            </div>
            {overallCount > 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold tabular-nums">{avg}</span>
                <span className="text-xs text-muted-foreground">({overallCount})</span>
              </div>
            ) : null}
          </div>

          <div className="flex gap-2 rounded-xl border border-sky-500/20 bg-sky-500/5 px-3 py-2.5 text-xs text-sky-800">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              To leave a review, buyers use <strong>Rate now</strong> on a completed order in Manage
              → Orders. Sellers can only view ratings here.
            </span>
          </div>

          {overallCount > 0 ? (
            <div className="flex max-w-md flex-col gap-1.5">
              {[5, 4, 3, 2, 1].map((s) => (
                <RatingBar key={s} star={s} count={hist[s - 1] || 0} total={overallCount} />
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((s) => (
              <Button
                key={s.id}
                type="button"
                size="sm"
                variant={sortBy === s.id ? 'default' : 'outline'}
                className={cn('h-8 rounded-lg text-xs', sortBy === s.id && 'bg-sky-500 text-white')}
                onClick={() => {
                  setSortBy(s.id)
                  setPage(1)
                }}
              >
                {s.label}
              </Button>
            ))}
            <select
              className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value)
                setPage(1)
              }}
            >
              <option value="all">All stars</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>
                  {n} stars
                </option>
              ))}
            </select>
          </div>

          {ratingsQuery.isLoading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Loading ratings…</p>
          ) : ratings.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-12 text-center">
              <MessageSquareText className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm font-medium">No ratings yet</p>
              <p className="max-w-sm text-xs text-muted-foreground">
                Ratings appear after buyers confirm and rate completed orders.
              </p>
            </div>
          ) : (
            <>
              <ul className="flex flex-col gap-3">
                {ratings.map((r) => (
                  <li
                    key={r.rating_id || `${r.username}-${r.create_time}`}
                    className="rounded-xl border border-border p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{r.username || 'Buyer'}</p>
                        {r.product_option ? (
                          <Badge variant="outline" className="mt-1 rounded-md text-[10px]">
                            {r.product_option}
                          </Badge>
                        ) : null}
                      </div>
                      <div className="flex shrink-0">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={cn(
                              'h-3.5 w-3.5',
                              s <= Number(r.number)
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-muted text-muted'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                    {r.body ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                        {r.body}
                      </p>
                    ) : null}
                    {r.image ? (
                      <div className="relative mt-2 h-20 w-20 overflow-hidden rounded-lg border">
                        <RemoteImage
                          src={GetAbosolutePathByRelative(r.image)}
                          alt="rating"
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                    ) : null}
                    {r.create_time ? (
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {new Date(Number(r.create_time)).toLocaleString()}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
              {totalPages > 1 ? (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-xs text-muted-foreground">
                    Page {page} of {totalPages} · {total} result{total !== 1 ? 's' : ''}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
