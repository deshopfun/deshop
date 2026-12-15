import {
  COLLECT_TYPE,
  DEFAULT_EXPLORE_CATEGORY_ID,
  PRODUCT_CATEGORY_TREE,
  PRODUCT_TYPE,
  findCategoryById,
  getCategoryInfo,
  productTypesForCategoryId,
  resolveExploreFromQuery,
} from '@/packages/constants'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useBrowseHistoryList } from '@/hooks/queries/useBrowseHistory'
import { useCollectList } from '@/hooks/queries/useCollect'
import { useChatFollowings } from '@/hooks/queries/useChat'
import { useMemo, useRef } from 'react'
import { GetAbosolutePathByRelative, GetImgSrcByProductType } from '@/utils/image'
import { useRouter } from 'next/router'
import DisplayMoney from '@/components/Currency/DisplayMoney'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import {
  Compass,
  ImageOff,
  Loader2,
  PackageOpen,
  Sparkles,
  Star,
  Tags,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useProductListInfinite } from '@/hooks/queries/useProductList'
import RemoteImage from '@/components/Image/RemoteImage'
import { toPlainSnippet } from '@/utils/storyTime'
import ProductBoostBadge from '@/components/Product/ProductBoostBadge'

const Explore = () => {
  const router = useRouter()
  const typeQ = router.isReady && typeof router.query.type === 'string' ? router.query.type : undefined
  const subQ = router.isReady && typeof router.query.sub === 'string' ? router.query.sub : undefined
  const { l1Id, selectedLeaf, activeSubId } = useMemo(() => {
    if (!router.isReady) {
      return {
        l1Id: DEFAULT_EXPLORE_CATEGORY_ID,
        selectedLeaf: null as string | null,
        activeSubId: null as string | null,
      }
    }
    return resolveExploreFromQuery(typeQ, subQ)
  }, [router.isReady, typeQ, subQ])
  const l1 = findCategoryById(l1Id) || PRODUCT_CATEGORY_TREE[0]
  const info = getCategoryInfo(selectedLeaf || l1Id)
  const listFilter = useMemo(() => {
    if (selectedLeaf) {
      return { productType: selectedLeaf, key: `leaf:${selectedLeaf}` }
    }
    const types = productTypesForCategoryId(l1Id)
    return { productTypes: types.join(','), key: `aisle:${l1Id}` }
  }, [l1Id, selectedLeaf])

  const productsRef = useRef<HTMLDivElement>(null)
  const isLogin = useUserPresistStore(useShallow((s) => s.isLogin))
  const historyQuery = useBrowseHistoryList(!!isLogin)
  const collectQuery = useCollectList(!!isLogin)
  const followQuery = useChatFollowings(!!isLogin)

  const affinity = useMemo(() => {
    const slugs = new Set<string>()
    const sellers = new Set<string>()
    for (const row of historyQuery.data ?? []) {
      if (row.slug) slugs.add(row.slug)
    }
    for (const row of collectQuery.data ?? []) {
      if (row.collect_type === COLLECT_TYPE.PRODUCT && row.slug) slugs.add(row.slug)
    }
    for (const row of followQuery.data ?? []) {
      if (row.username) sellers.add(row.username.toLowerCase())
    }
    return { slugs, sellers }
  }, [historyQuery.data, collectQuery.data, followQuery.data])

  const {
    data,
    isLoading: loading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useProductListInfinite(listFilter)

  const aisleFilterActive = Boolean(selectedLeaf || l1Id)
  const products = useMemo(() => {
    const flat = data?.pages.flatMap((page) => page) ?? []
    const score = (item: (typeof flat)[number]) => {
      let s = item.is_promote === 'true' ? 2 : 0
      if (item.boost_weight && item.boost_weight > 0) s += Math.min(item.boost_weight, 100)
      // Category / leaf filters: aisle boosts get an extra lift on that surface.
      if (aisleFilterActive && item.boost_kind === 'aisle') s += 25
      if (item.boost_kind === 'home') s += 15
      if (item.slug && affinity.slugs.has(item.slug)) s += 8
      if (item.username && affinity.sellers.has(item.username.toLowerCase())) s += 4
      return s
    }
    return [...flat].sort((a, b) => {
      const diff = score(b) - score(a)
      if (diff !== 0) return diff
      return Number(b.create_time || 0) - Number(a.create_time || 0)
    })
  }, [data, affinity, aisleFilterActive])

  const handleL1Click = (id: string) => {
    void router.push(
      { pathname: router.pathname, query: { type: id } },
      undefined,
      { shallow: true, scroll: false }
    )
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleL2Click = (leafId: string | null) => {
    const query: Record<string, string> = { type: l1Id }
    if (leafId) query.sub = leafId
    void router.push({ pathname: router.pathname, query }, undefined, {
      shallow: true,
      scroll: false,
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 py-2 sm:gap-10 sm:py-4 lg:py-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-sky-500/10" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-cyan-400/10" />
        <div className="relative flex flex-col gap-2">
          <div className="flex items-center gap-2.5 text-sky-600">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">Browse</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Explore
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Shop by aisle — gift cards, U-cards, game top-ups, skins, subscriptions, keys — or open
            Guides to compare tools.
          </p>
          {isLogin ? (
            <div className="pt-1">
              <Button asChild size="sm" variant="outline" className="rounded-xl">
                <Link href="/following">
                  <Users className="h-3.5 w-3.5" />
                  Following feed
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <section className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Aisles</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {PRODUCT_CATEGORY_TREE.length} top-level shelves · pick a subcategory below
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {PRODUCT_CATEGORY_TREE.map((node) => {
            const active = l1Id === node.id
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleL1Click(node.id)}
                aria-pressed={active}
                className={cn(
                  'group relative rounded-2xl border bg-card p-3 text-left transition-all duration-200',
                  'hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md',
                  active ? 'border-sky-500 shadow-sm ring-2 ring-sky-500/25' : 'border-border'
                )}
              >
                <div className="flex items-center gap-3">
                  <RemoteImage
                    src={GetImgSrcByProductType(node.id)}
                    alt=""
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-border"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {node.label}
                      {node.kind === 'guides' ? (
                        <span className="ml-1 text-[10px] font-normal text-sky-600">guide</span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
                      {node.description}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section ref={productsRef} className="flex scroll-mt-24 flex-col gap-6">
        <div className="flex flex-col gap-5 rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-card to-card p-5 sm:flex-row sm:items-center sm:p-6">
          <RemoteImage
            src={GetImgSrcByProductType(selectedLeaf || l1Id)}
            alt={info.label}
            width={80}
            height={80}
            className="h-20 w-20 shrink-0 rounded-2xl object-cover shadow-sm ring-1 ring-border"
          />
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">{info.label}</h2>
              <Badge variant="secondary" className="font-medium">
                {loading ? '…' : `${products.length}${hasNextPage ? '+' : ''} items`}
              </Badge>
            </div>
            {isLogin && (affinity.slugs.size > 0 || affinity.sellers.size > 0) ? (
              <p className="text-xs text-sky-700 dark:text-sky-300">
                For you — listings you viewed, saved, or from people you follow rank first.
              </p>
            ) : null}
            <p className="max-w-2xl text-sm text-muted-foreground">{info.desc}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleL2Click(null)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  !selectedLeaf
                    ? 'border-sky-500 bg-sky-500 text-white'
                    : 'border-border text-muted-foreground hover:text-foreground'
                )}
              >
                All {l1?.label}
              </button>
              {(l1?.children ?? []).map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => handleL2Click(child.id)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    selectedLeaf === child.productType || activeSubId === child.id
                      ? 'border-sky-500 bg-sky-500 text-white'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {child.label}
                </button>
              ))}
            </div>
            {(selectedLeaf === PRODUCT_TYPE.PAYMENTS || l1Id === 'guides') && (
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="rounded-xl">
                  <Link href="/compare/payments">
                    <Tags className="h-3.5 w-3.5" />
                    Side-by-side compare
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="rounded-xl">
                  <Link href="/#advisor">Ask advisor</Link>
                </Button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-muted-foreground">Examples:</span>
              {info.examples.map((ex) => (
                <Badge
                  key={ex}
                  variant="outline"
                  className="border-border bg-background/60 text-xs font-normal text-foreground"
                >
                  {ex}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl border border-border bg-muted" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-border bg-card py-20 text-center text-sm text-muted-foreground">
            Something went wrong. Please try again.
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((item, index) => {
                const cover = item.images?.[0]?.src
                const plainBody = toPlainSnippet(item.body_html || '')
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
                          <>
                            {plainBody ? (
                              <p className="line-clamp-3 text-sm text-muted-foreground">{plainBody}</p>
                            ) : null}
                            <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                              Compare plans · open official link
                            </p>
                          </>
                        ) : (
                          item.variants &&
                          item.variants.length > 0 && (
                            <>
                              <p className="text-xs text-muted-foreground">
                                {item.variants[0].option}
                              </p>
                              <div className="mt-1 flex items-center justify-between">
                                <p className="text-base font-bold text-red-500">
                                  <DisplayMoney
                                    amount={item.variants[0].price}
                                    fromCurrency={item.currency}
                                  />
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {item.variants[0].inventory_quantity} in stock
                                </p>
                              </div>
                            </>
                          )
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
            {hasNextPage && (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  className="h-11 min-w-[200px] rounded-full"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Show more products'
                  )}
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
            <PackageOpen className="mx-auto mb-4 h-14 w-14 text-muted-foreground/40" />
            <h3 className="mb-2 text-xl font-semibold text-foreground">No products found</h3>
            <p className="text-sm text-muted-foreground">
              {info.label} is currently empty.
              <br />
              Try another category, or be the first to list one here.
            </p>
            <Button
              className="mt-6"
              onClick={() => {
                void router.push('/create')
              }}
            >
              Create a listing
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}

export default Explore
