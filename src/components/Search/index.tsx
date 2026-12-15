import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import {
  ChevronRight,
  Compass,
  Loader2,
  Package,
  Search as SearchIcon,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import { useSearchTyped } from '@/hooks/queries/useSearch'
import { useAISemanticSearch } from '@/hooks/queries/useAI'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import ContactSellerButton from '@/components/Chat/ContactSellerButton'
import type { ProductType } from '@/utils/types'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { toPlainSnippet } from '@/utils/storyTime'

type Tab = 'products' | 'profiles'

function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value
  )
}

const Search = () => {
  const router = useRouter()
  const q = typeof router.query.q === 'string' ? router.query.q : ''
  const initialTab: Tab = router.query.type === 'profiles' ? 'profiles' : 'products'

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )
  const { uuid: myUuid } = useUserPresistStore(useShallow((s) => ({ uuid: s.uuid })))

  const [inputValue, setInputValue] = useState(q)
  const [tab, setTab] = useState<Tab>(initialTab)
  const [aiProducts, setAiProducts] = useState<ProductType[] | null>(null)
  const semantic = useAISemanticSearch()

  const searchQuery = useSearchTyped(q, tab, router.isReady && !!q.trim())

  const products = useMemo(() => {
    if (aiProducts && tab === 'products') return aiProducts
    return searchQuery.data?.pages.flatMap((p) => p.products ?? []) ?? []
  }, [searchQuery.data, aiProducts, tab])
  const profiles = useMemo(
    () => searchQuery.data?.pages.flatMap((p) => p.profiles ?? []) ?? [],
    [searchQuery.data]
  )
  const productsTotal = searchQuery.data?.pages.at(-1)?.total_product ?? 0
  const profilesTotal = searchQuery.data?.pages.at(-1)?.total_profile ?? 0

  const loading = searchQuery.isLoading
  const loadingMore = searchQuery.isFetchingNextPage

  useEffect(() => {
    setInputValue(q)
    setAiProducts(null)
  }, [q])

  useEffect(() => {
    if (router.query.type === 'profiles' || router.query.type === 'products') {
      setTab(router.query.type)
    }
  }, [router.query.type])

  useEffect(() => {
    if (searchQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (searchQuery.error as Error)?.message ||
          'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [searchQuery.isError, searchQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  const switchTab = (next: Tab) => {
    setTab(next)
    void router.replace({ pathname: '/search', query: { q, type: next } }, undefined, {
      shallow: true,
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed) return
    void router.push({ pathname: '/search', query: { q: trimmed, type: tab } })
  }

  const currentTotal = tab === 'products' ? productsTotal : profilesTotal
  const currentList = tab === 'products' ? products : profiles
  const hasMore = searchQuery.hasNextPage

  return (
    <div className="mx-auto w-full max-w-3xl py-2 sm:py-4">
      <form onSubmit={handleSubmit} className="relative mb-6 sm:mb-8">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search listings, sellers…"
          className={cn(
            'h-12 w-full rounded-xl border border-border bg-muted/40 pl-11 pr-11 text-base text-foreground outline-none transition-colors',
            'placeholder:text-muted-foreground',
            'focus:border-sky-500/50 focus:bg-background focus:ring-2 focus:ring-sky-500/20'
          )}
        />
        {inputValue && (
          <button
            type="button"
            aria-label="Clear"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => {
              setInputValue('')
            }}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      <div className="mb-4 flex flex-col gap-1 sm:mb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {q ? (
            <>
              Results for “{q}”
              {!loading && (
                <span className="font-normal text-muted-foreground">
                  {' '}
                  · {formatCompactNumber(currentTotal)} {tab}
                </span>
              )}
            </>
          ) : (
            'Search'
          )}
        </h1>
        {!q && (
          <p className="text-sm text-muted-foreground">
            Find products and creators across the marketplace.
          </p>
        )}
      </div>

      {q && tab === 'products' ? (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-xl gap-1.5"
            disabled={semantic.isPending || !q.trim()}
            onClick={async () => {
              try {
                const data = await semantic.mutateAsync({ q: q.trim(), limit: 20 })
                setAiProducts(data.products || [])
                setSnackSeverity(data.available ? 'success' : 'error')
                setSnackMessage(
                  data.available
                    ? 'AI re-ranked results'
                    : data.message || 'AI unavailable — showing keyword results'
                )
                setSnackOpen(true)
              } catch (e) {
                setSnackSeverity('error')
                setSnackMessage(getErrorMessage(e, 'AI search failed — keyword results unchanged'))
                setSnackOpen(true)
              }
            }}
          >
            {semantic.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            AI re-rank
          </Button>
          {aiProducts ? (
            <button
              type="button"
              className="text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setAiProducts(null)}
            >
              Reset to keyword order
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mb-6 flex items-center gap-1 border-b border-border">
        {(['products', 'profiles'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => switchTab(t)}
            className={cn(
              'inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium capitalize -mb-px transition-colors',
              tab === t
                ? 'border-sky-500 text-sky-600'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            {t === 'products' ? (
              <Package className="h-3.5 w-3.5" />
            ) : (
              <UserRound className="h-3.5 w-3.5" />
            )}
            {t}
          </button>
        ))}
      </div>

      {!q && (
        <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <SearchIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">Type a keyword above to start searching.</p>
          <Button asChild variant="outline" className="mt-5 rounded-xl">
            <Link href="/explore">
              <Compass className="mr-2 h-4 w-4" />
              Browse categories
            </Link>
          </Button>
        </div>
      )}

      {loading && (
        <div className="space-y-0">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-center gap-4 border-b border-border py-5"
            >
              <div className="h-14 w-14 shrink-0 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-32 rounded bg-muted" />
                <div className="h-4 w-64 max-w-full rounded bg-muted" />
                <div className="h-3 w-24 rounded bg-muted" />
              </div>
              <div className="h-6 w-16 rounded bg-muted" />
            </div>
          ))}
        </div>
      )}

      {!loading && q && currentList.length === 0 && (
        <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-foreground">
            No {tab} found for “{q}”
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different search term.</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => switchTab(tab === 'products' ? 'profiles' : 'products')}>
              Search {tab === 'products' ? 'profiles' : 'products'} instead
            </Button>
            <Button asChild className="rounded-xl bg-sky-500 hover:bg-sky-600">
              <Link href="/explore">Explore categories</Link>
            </Button>
          </div>
        </div>
      )}

      {!loading && tab === 'products' && products.length > 0 && (
        <div>
          {products.map((m) => (
            <button
              key={m.product_id}
              type="button"
              onClick={() => void router.push(`/products/${m.slug ? m.slug : m.product_id}`)}
              className="-mx-2 flex w-full items-center gap-4 rounded-xl border-b border-border px-2 py-4 text-left transition-colors hover:bg-muted/50"
            >
              {m.images?.[0]?.src ? (
                <RemoteImage
                  src={GetAbosolutePathByRelative(m.images[0].src)}
                  alt=""
                  width={56}
                  height={56}
                  className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Package className="h-5 w-5 text-muted-foreground" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-medium text-foreground">{m.title}</p>
                {m.tags && (
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">{m.tags}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-600">
                  {m.product_type}
                </span>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </button>
          ))}
        </div>
      )}

      {!loading && tab === 'profiles' && profiles.length > 0 && (
        <div>
          {profiles.map((p) => (
            <div
              key={p.uuid}
              className="-mx-2 flex w-full items-center gap-3 rounded-xl border-b border-border px-2 py-4 transition-colors hover:bg-muted/50"
            >
              <button
                type="button"
                onClick={() => void router.push(`/profile/${p.username}`)}
                className="flex min-w-0 flex-1 items-center gap-4 text-left"
              >
                {p.avatar_url ? (
                  <RemoteImage
                    src={GetAbosolutePathByRelative(p.avatar_url, 'avatar')}
                    alt=""
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted">
                    <UserRound className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-medium text-foreground">{p.username}</p>
                  <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                    <span>@{p.username}</span>
                    {(() => {
                      const bio = toPlainSnippet(p.bio)
                      return bio ? <span className="truncate">{bio}</span> : null
                    })()}
                  </div>
                </div>

                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
              </button>

              {p.uuid !== myUuid ? (
                <ContactSellerButton peerUuid={p.uuid} label="Message" className="shrink-0" />
              ) : null}
            </div>
          ))}
        </div>
      )}

      {!loading && hasMore && (
        <div className="flex justify-center py-8">
          <Button
            type="button"
            variant="outline"
            className="min-w-[160px] rounded-full"
            onClick={() => searchQuery.fetchNextPage()}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              'Load more'
            )}
          </Button>
        </div>
      )}
    </div>
  )
}

export default Search
