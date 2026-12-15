import { useMemo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Compass,
  ImageOff,
  Loader2,
  PackageOpen,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import DisplayMoney from '@/components/Currency/DisplayMoney'
import RemoteImage from '@/components/Image/RemoteImage'
import ProductBoostBadge from '@/components/Product/ProductBoostBadge'
import { useFollowFeedInfinite } from '@/hooks/queries/useFollowFeed'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { toPlainSnippet } from '@/utils/storyTime'

const Following = () => {
  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useFollowFeedInfinite(true)

  const products = useMemo(() => data?.pages.flatMap((page) => page) ?? [], [data])

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 py-2 sm:py-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-sky-500/10" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Following
              </h1>
              <p className="mt-0.5 max-w-xl text-sm text-muted-foreground">
                New and updated listings from sellers you follow. You also get in-app and email
                alerts when they publish (if Product notifications are on).
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="h-9 shrink-0 rounded-xl">
            <Link href="/explore">
              <Compass className="h-3.5 w-3.5" />
              Explore aisles
            </Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl border border-border bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-border bg-card py-20 text-center text-sm text-muted-foreground">
          Something went wrong. Please try again.
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <PackageOpen className="h-6 w-6" />
          </span>
          <div className="space-y-1">
            <p className="font-semibold text-foreground">No listings from people you follow yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Follow sellers from their profile or chat. When they publish, their products show up
              here.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild className="rounded-xl">
              <Link href="/explore">Browse Explore</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl">
              <Link href="/live">See marketplace activity</Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((item, index) => {
              const cover = item.images?.[0]?.src
              const plainBody = toPlainSnippet(item.body_html || '')
              const price = item.variants?.[0]?.price
              return (
                <Link
                  key={item.product_id ?? index}
                  href={`/products/${item.slug || item.product_id}`}
                  className="block"
                >
                  <Card className="group h-full overflow-hidden border-border transition-all duration-200 hover:-translate-y-1 hover:border-sky-500/30 hover:shadow-md">
                    <div className="relative h-48 w-full overflow-hidden bg-muted">
                      {cover ? (
                        <>
                          <RemoteImage
                            src={GetAbosolutePathByRelative(cover)}
                            alt=""
                            aria-hidden="true"
                            fill
                            sizes="(max-width: 768px) 50vw, 20vw"
                            className="scale-110 object-cover opacity-60 blur-xl"
                          />
                          <RemoteImage
                            src={GetAbosolutePathByRelative(cover)}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 50vw, 20vw"
                            className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                          <ImageOff className="h-8 w-8" />
                        </div>
                      )}
                      {item.is_promote === 'true' ? (
                        <Badge className="absolute left-2 top-2 gap-1 border-0 bg-amber-500/95 text-[10px] font-semibold text-white hover:bg-amber-500">
                          <Sparkles className="h-3 w-3" />
                          Pricing guide
                        </Badge>
                      ) : (
                        <ProductBoostBadge
                          boostWeight={item.boost_weight}
                          boostKind={item.boost_kind}
                          boostEndsAt={item.boost_ends_at}
                          showCountdown
                        />
                      )}
                    </div>

                    <CardContent className="space-y-2 p-3 sm:p-4">
                      {item.username ? (
                        <div className="flex items-center gap-1.5">
                          <Avatar className="h-5 w-5 border border-border">
                            <AvatarImage
                              src={GetAbosolutePathByRelative(item.user_avatar_url, 'avatar')}
                            />
                            <AvatarFallback className="text-[9px]">
                              {item.username.slice(0, 1).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate text-[11px] font-medium text-muted-foreground">
                            {item.username}
                          </span>
                        </div>
                      ) : null}

                      <p className="line-clamp-2 text-sm font-semibold text-foreground">
                        {item.title}
                      </p>

                      {Number(item.rating_count) > 0 ? (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-semibold tabular-nums text-foreground">
                            {item.rating_average || '0.0'}
                          </span>
                          <span>({item.rating_count})</span>
                        </div>
                      ) : null}

                      {item.is_promote === 'true' ? (
                        <p className="text-xs font-medium text-sky-600">See plans & pricing</p>
                      ) : price ? (
                        <p className="text-sm font-bold text-foreground">
                          <DisplayMoney amount={price} fromCurrency={item.currency} showOriginal />
                        </p>
                      ) : null}

                      {plainBody ? (
                        <p className="line-clamp-2 text-xs text-muted-foreground">{plainBody}</p>
                      ) : null}
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>

          {hasNextPage ? (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                className="rounded-xl"
                disabled={isFetchingNextPage}
                onClick={() => void fetchNextPage()}
              >
                {isFetchingNextPage ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading…
                  </>
                ) : (
                  'Load more'
                )}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

export default Following
