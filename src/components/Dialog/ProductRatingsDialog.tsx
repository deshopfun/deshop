import { RATING_TYPE, SORT_BY_TYPE } from '@/packages/constants'
import { useEffect, useState } from 'react'
import { useSnackPresistStore } from '@/lib'
import { RatingType } from '@/utils/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useProductRatings } from '@/hooks/queries/useProductRating'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Star, Search, MessageSquare, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import { histogramFromRatings } from '@/components/Product/ProductDetailParts'

interface DialogType {
  product_id: number
  ratings: RatingType[]
  rating_average?: string
  rating_count?: number
  rating_histogram?: number[]
  openDialog: boolean
  setOpenDialog: (value: boolean) => void
}

const StarRow = ({
  value,
  max = 5,
  size = 'sm',
}: {
  value: number
  max?: number
  size?: 'sm' | 'md'
}) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: max }).map((_, i) => (
      <Star
        key={i}
        className={cn(
          size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4',
          i < Math.round(value) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'
        )}
      />
    ))}
  </div>
)

const RatingBar = ({
  star,
  count,
  total,
  active,
  onClick,
}: {
  star: number
  count: number
  total: number
  active?: boolean
  onClick?: () => void
}) => {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-2.5 w-full rounded-lg px-1.5 py-1 transition-colors',
        active ? 'bg-amber-50' : 'hover:bg-gray-100'
      )}
    >
      <div className="flex items-center gap-1 shrink-0 w-10">
        <span className="text-xs font-medium text-gray-700">{star}</span>
        <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
      </div>
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground w-6 text-right tabular-nums">{count}</span>
    </button>
  )
}

export default function ProductRatingsDialog({
  product_id,
  ratings: propsRatings,
  rating_average,
  rating_count,
  rating_histogram,
  openDialog,
  setOpenDialog,
}: DialogType) {
  const [reviewSearch, setReviewSearch] = useState('')
  const [selectSortBy, setSelectSortBy] = useState(SORT_BY_TYPE.NEWEST)
  const [selectRating, setSelectRating] = useState('all')
  const [page, setPage] = useState(1)
  const pageSize = 20

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const ratingsQuery = useProductRatings(
    product_id,
    selectSortBy,
    selectRating,
    openDialog && !!product_id,
    page,
    pageSize
  )
  const list = ratingsQuery.data
  const ratings = list?.items ?? propsRatings ?? []
  const avgRating = list?.average || rating_average || '0.0'
  const hist =
    Array.isArray(list?.histogram) && list!.histogram.length === 5
      ? list!.histogram
      : Array.isArray(rating_histogram) && rating_histogram.length === 5
        ? rating_histogram
        : histogramFromRatings(propsRatings || [])
  const overallCount =
    hist.reduce((a, b) => a + Number(b || 0), 0) ||
    Number(rating_count || 0) ||
    (propsRatings?.length || 0)
  const filteredTotal = Number(list?.total ?? ratings.length)
  const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize))

  const filteredRatings = ratings.filter(
    (r) =>
      !reviewSearch ||
      r.body?.toLowerCase().includes(reviewSearch.toLowerCase()) ||
      r.username?.toLowerCase().includes(reviewSearch.toLowerCase())
  )

  useEffect(() => {
    if (ratingsQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (ratingsQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [
    ratingsQuery.isError,
    ratingsQuery.error,
    setSnackSeverity,
    setSnackMessage,
    setSnackOpen,
  ])

  const handleStarFilter = (star: number) => {
    const val = String(star)
    setSelectRating(selectRating === val ? 'all' : val)
    setPage(1)
  }

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl shadow-xl">
        <DialogHeader className="px-6 py-4 border-b shrink-0 bg-white">
          <DialogTitle className="text-lg font-semibold tracking-tight">
            Ratings & Reviews
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-6 bg-gradient-to-b from-gray-50 to-white border-b">
            <div className="flex items-center gap-6 sm:gap-10">
              <div className="flex flex-col items-center gap-1.5 shrink-0 min-w-[88px]">
                <span className="text-5xl font-bold tracking-tight text-gray-900 leading-none">
                  {avgRating}
                </span>
                <StarRow value={Number(avgRating)} size="md" />
                <span className="text-xs text-muted-foreground mt-1">
                  {overallCount} review{overallCount !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-0.5">
                {[5, 4, 3, 2, 1].map((s) => (
                  <RatingBar
                    key={s}
                    star={s}
                    count={hist[s - 1] || 0}
                    total={overallCount}
                    active={selectRating === String(s)}
                    onClick={() => handleStarFilter(s)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="px-6 py-3.5 border-b bg-white sticky top-0 z-10">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search reviews..."
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                className="pl-9 pr-9 h-9 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-muted-foreground focus-visible:ring-sky-500"
              />
              {reviewSearch && (
                <button
                  type="button"
                  onClick={() => setReviewSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex gap-2 mt-2.5">
              <Select
                value={selectSortBy}
                onValueChange={(v) => {
                  setSelectSortBy(v)
                  setPage(1)
                }}
              >
                <SelectTrigger className="h-9 flex-1 bg-gray-50 border-gray-200">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SORT_BY_TYPE).map(([k, v]) => (
                    <SelectItem key={k} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectRating}
                onValueChange={(v) => {
                  setSelectRating(v)
                  setPage(1)
                }}
              >
                <SelectTrigger className="h-9 flex-1 bg-gray-50 border-gray-200">
                  <SelectValue placeholder="All stars" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All stars</SelectItem>
                  {Object.entries(RATING_TYPE)
                    .filter(([, v]) => v !== 'RESET')
                    .map(([k, v]) => (
                      <SelectItem key={k} value={v}>
                        {v} Stars
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="px-6 py-5">
            <p className="text-xs font-medium text-muted-foreground mb-4 uppercase tracking-wide">
              {reviewSearch ? filteredRatings.length : filteredTotal} result
              {(reviewSearch ? filteredRatings.length : filteredTotal) !== 1 ? 's' : ''}
            </p>

            {ratingsQuery.isLoading ? (
              <p className="py-16 text-center text-sm text-muted-foreground">Loading reviews…</p>
            ) : filteredRatings.length > 0 ? (
              <div className="flex flex-col gap-1">
                {filteredRatings.map((item, index) => (
                  <div
                    key={item.rating_id || index}
                    className="rounded-xl border border-gray-100 bg-white p-4 hover:border-gray-200 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-gray-100">
                          <AvatarFallback className="text-sm bg-sky-50 text-sky-600 font-semibold">
                            {item.username?.[0]?.toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-semibold text-gray-900 truncate">
                            {item.username || 'Anonymous'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {item.create_time
                              ? new Date(item.create_time).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : ''}
                          </span>
                        </div>
                      </div>
                      <StarRow value={item.number} />
                    </div>

                    {item.product_option && (
                      <div className="flex flex-wrap gap-1.5 mb-2.5">
                        {item.product_option.split(',').map((opt, i) => (
                          <Badge
                            key={i}
                            variant="secondary"
                            className="text-[11px] font-normal bg-gray-100 text-gray-600 hover:bg-gray-100"
                          >
                            {opt.trim()}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {item.image && (
                      <RemoteImage
                        src={GetAbosolutePathByRelative(item.image)}
                        alt="review"
                        width={80}
                        height={80}
                        className="mb-2.5 h-20 w-20 object-cover rounded-lg border border-gray-100"
                      />
                    )}

                    {item.body && (
                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                        {item.body}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                <div className="h-16 w-16 rounded-2xl bg-gray-50 flex items-center justify-center">
                  <MessageSquare className="h-7 w-7 text-gray-300" />
                </div>
                <div>
                  <p className="font-medium text-sm text-gray-800">No reviews found</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Try adjusting your search or filters
                  </p>
                </div>
                {(reviewSearch || selectRating !== 'all') && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-1"
                    onClick={() => {
                      setReviewSearch('')
                      setSelectRating('all')
                      setPage(1)
                    }}
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            )}

            {!reviewSearch && totalPages > 1 ? (
              <div className="mt-4 flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="px-6 py-3.5 border-t bg-white shrink-0">
          <Button
            variant="outline"
            className="w-full h-10 rounded-xl"
            onClick={() => setOpenDialog(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
