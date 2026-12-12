import { PRODUCT_TYPE } from '@/packages/constants'
import { useMemo, useRef, useState } from 'react'
import { GetAbosolutePathByRelative, GetImgSrcByProductType } from '@/utils/image'
import { useRouter } from 'next/router'
import DisplayMoney from '@/components/Currency/DisplayMoney'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import {
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  ImageOff,
  Loader2,
  PackageOpen,
  Sparkles,
  Star,
  Tags,
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useProductListInfinite } from '@/hooks/queries/useProductList'
import RemoteImage from '@/components/Image/RemoteImage'
import { stripHtml } from '@/utils/storyTime'

const DEFAULT_VISIBLE = 10

const PRODUCT_TYPE_INFO: Record<string, { desc: string; examples: string[] }> = {
  [PRODUCT_TYPE.OPENSOURCE]: {
    desc: 'Community-built projects whose source code is publicly available.',
    examples: ['Libraries', 'Protocols', 'Self-hosted apps'],
  },
  [PRODUCT_TYPE.AI]: {
    desc: 'Models, agents, and tools powered by artificial intelligence.',
    examples: ['AI agents', 'Model APIs', 'Prompt tools'],
  },
  [PRODUCT_TYPE.INFRASTRUCTURE]: {
    desc: 'Nodes, networks, and core services that other products build on.',
    examples: ['RPC nodes', 'Storage', 'Bridges'],
  },
  [PRODUCT_TYPE.DEVTOOLS]: {
    desc: 'SDKs, libraries, and tooling that make building faster.',
    examples: ['SDKs', 'Testing', 'Deployment'],
  },
  [PRODUCT_TYPE.DEFI]: {
    desc: 'Lending, staking, yield, and other decentralized financial protocols.',
    examples: ['Lending', 'Staking', 'Yield'],
  },
  [PRODUCT_TYPE.EXCHANGE]: {
    desc: 'Exchanges, DEXs, and aggregators for trading digital assets.',
    examples: ['DEX', 'Aggregators', 'Trading bots'],
  },
  [PRODUCT_TYPE.WALLET]: {
    desc: 'Apps and hardware to store, send, and manage your assets.',
    examples: ['Mobile wallets', 'Hardware', 'Multisig'],
  },
  [PRODUCT_TYPE.PAYMENTS]: {
    desc: 'Compare crypto checkout and invoicing tools — pricing, custody, and who each stack is for.',
    examples: ['BTCPay', 'Gateways', 'Invoicing', 'Lightning'],
  },
  [PRODUCT_TYPE.NFT]: {
    desc: 'Digital collectibles, marketplaces, and creator tools.',
    examples: ['Collections', 'Marketplaces', 'Minting'],
  },
  [PRODUCT_TYPE.RWA]: {
    desc: 'Real-world assets such as property or bonds, represented on-chain.',
    examples: ['Real estate', 'Bonds', 'Commodities'],
  },
  [PRODUCT_TYPE.GAMING]: {
    desc: 'Games, in-game economies, and companion tools for players.',
    examples: ['Games', 'Guilds', 'Companion apps'],
  },
  [PRODUCT_TYPE.SOCIAL]: {
    desc: 'Communities, messaging, and social networks.',
    examples: ['Communities', 'Messaging', 'Social feeds'],
  },
  [PRODUCT_TYPE.MEDIA]: {
    desc: 'Content, streaming, publishing, and creative media.',
    examples: ['Publishing', 'Video', 'Music'],
  },
  [PRODUCT_TYPE.EDUCATION]: {
    desc: 'Courses, tutorials, and learning resources.',
    examples: ['Courses', 'Tutorials', 'Workshops'],
  },
  [PRODUCT_TYPE.PRODUCTIVITY]: {
    desc: 'Tools that help you plan, organize, and get work done.',
    examples: ['Notes', 'Task management', 'Automation'],
  },
  [PRODUCT_TYPE.DAO]: {
    desc: 'Governance, voting, and treasury tools for on-chain organizations.',
    examples: ['Voting', 'Treasury', 'Contributor tools'],
  },
  [PRODUCT_TYPE.IDENTITY]: {
    desc: 'Digital identity, credentials, and verification.',
    examples: ['Login', 'Credentials', 'Reputation'],
  },
  [PRODUCT_TYPE.SECURITY]: {
    desc: 'Audits, protection, and privacy tools that keep assets and data safe.',
    examples: ['Audits', 'Monitoring', 'Privacy'],
  },
  [PRODUCT_TYPE.DATA]: {
    desc: 'Dashboards, indexers, and analytics that make sense of data.',
    examples: ['Dashboards', 'Indexers', 'Reports'],
  },
  [PRODUCT_TYPE.OTHER]: {
    desc: "Everything that doesn't fit the categories above.",
    examples: ['Misc.'],
  },
}

const resolveType = (q: string): string => {
  if (!q) return PRODUCT_TYPE.OPENSOURCE
  const byKey = PRODUCT_TYPE[q.toUpperCase() as keyof typeof PRODUCT_TYPE]
  if (byKey) return byKey
  const byValue = Object.values(PRODUCT_TYPE).find((v) => v.toLowerCase() === q.toLowerCase())
  return byValue ?? PRODUCT_TYPE.OPENSOURCE
}

/** Card snippet: strip HTML + light Markdown markers for readable previews. */
const toPlainSnippet = (raw: string) =>
  stripHtml(raw || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[`*_~>#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const Explore = () => {
  const router = useRouter()
  const type = typeof router.query.type === 'string' ? router.query.type : ''
  const currentProductType = useMemo(() => resolveType(type), [type])
  const info = PRODUCT_TYPE_INFO[currentProductType]

  const [showMore, setShowMore] = useState(false)
  const productsRef = useRef<HTMLDivElement>(null)

  const {
    data,
    isLoading: loading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useProductListInfinite(currentProductType)

  const products = useMemo(() => {
    const flat = data?.pages.flatMap((page) => page) ?? []
    // Featured first within the loaded pages (server still newest-first).
    return [...flat].sort((a, b) => {
      const af = a.is_promote === 'true' ? 1 : 0
      const bf = b.is_promote === 'true' ? 1 : 0
      if (af !== bf) return bf - af
      return Number(b.create_time || 0) - Number(a.create_time || 0)
    })
  }, [data])

  const handleCategoryClick = (key: string) => {
    void router.push(
      { pathname: router.pathname, query: { ...router.query, type: key } },
      undefined,
      {
        shallow: true,
        scroll: false,
      }
    )
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const categories = Object.entries(PRODUCT_TYPE)
  const visibleCategories = showMore ? categories : categories.slice(0, DEFAULT_VISIBLE)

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
            Browse by category to compare tools and listings. Featured pages highlight pricing and
            official links; marketplace products check out wallet to wallet.
          </p>
        </div>
      </div>

      <section className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Categories</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {categories.length} product types across the marketplace
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {visibleCategories.map(([key, value]) => {
            const active = currentProductType === value
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCategoryClick(key)}
                aria-pressed={active}
                className={cn(
                  'group relative rounded-2xl border bg-card p-3 text-left transition-all duration-200',
                  'hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-md',
                  active
                    ? 'border-sky-500 ring-2 ring-sky-500/25 shadow-sm'
                    : 'border-border'
                )}
              >
                <div className="flex items-center gap-3">
                  <RemoteImage
                    src={GetImgSrcByProductType(value)}
                    alt=""
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-border"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{value}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">
                      {PRODUCT_TYPE_INFO[value]?.desc}
                    </p>
                  </div>
                </div>
                {active && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-sky-500 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {categories.length > DEFAULT_VISIBLE && (
          <div className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => setShowMore((v) => !v)}
              className="gap-2 rounded-xl"
            >
              {showMore ? (
                <>
                  Show less <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Show all {categories.length} categories <ChevronDown className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        )}
      </section>

      <section ref={productsRef} className="flex scroll-mt-24 flex-col gap-6">
        <div className="flex flex-col gap-5 rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-card to-card p-5 sm:flex-row sm:items-center sm:p-6">
          <RemoteImage
            src={GetImgSrcByProductType(currentProductType)}
            alt={currentProductType}
            width={80}
            height={80}
            className="h-20 w-20 shrink-0 rounded-2xl object-cover shadow-sm ring-1 ring-border"
          />
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {currentProductType}
              </h2>
              <Badge variant="secondary" className="font-medium">
                {loading ? '…' : `${products.length}${hasNextPage ? '+' : ''} items`}
              </Badge>
            </div>
            {info && (
              <>
                <p className="max-w-2xl text-sm text-muted-foreground">{info.desc}</p>
                {currentProductType === PRODUCT_TYPE.PAYMENTS ? (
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
                ) : null}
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
                {currentProductType === PRODUCT_TYPE.PAYMENTS ? (
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400">
                    <Tags className="h-3.5 w-3.5" />
                    Start with Featured pricing guides — then open official links to verify fees.
                  </p>
                ) : null}
              </>
            )}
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
                        ) : null}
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
              {currentProductType} is currently empty.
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
