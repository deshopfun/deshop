import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { Clock, Loader2, Package, Search as SearchIcon, UserRound, X } from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useSearchAll } from '@/hooks/queries/useSearch'
import { cn } from '@/lib/utils'
import { toPlainSnippet } from '@/utils/storyTime'

type Tab = 'products' | 'profiles'

const DEBOUNCE_MS = 250
const RECENT_KEY = 'deshop.recentSearches'
const MAX_RECENT = 8

type Props = {
  autoFocus?: boolean
  className?: string
  onNavigate?: () => void
}

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

function readRecent(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, MAX_RECENT)
      : []
  } catch {
    return []
  }
}

function pushRecent(term: string) {
  const trimmed = term.trim()
  if (!trimmed) return
  const next = [trimmed, ...readRecent().filter((x) => x.toLowerCase() !== trimmed.toLowerCase())].slice(
    0,
    MAX_RECENT
  )
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    /* ignore quota */
  }
}

function clearRecent() {
  try {
    localStorage.removeItem(RECENT_KEY)
  } catch {
    /* ignore */
  }
}

const HomeSearch = ({ autoFocus = false, className, onNavigate }: Props) => {
  const router = useRouter()
  const listboxId = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('products')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [recent, setRecent] = useState<string[]>([])

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS)
  const searchQuery = useSearchAll(debouncedQuery, open)
  const data = searchQuery.data ?? {
    products: [],
    profiles: [],
    total_product: 0,
    total_profile: 0,
  }
  const loading = searchQuery.isFetching && debouncedQuery.trim().length > 0

  // Prefill from /search?q=
  useEffect(() => {
    if (!router.isReady) return
    if (router.pathname !== '/search') return
    const q = typeof router.query.q === 'string' ? router.query.q : ''
    if (q) setQuery(q)
    if (router.query.type === 'profiles' || router.query.type === 'products') {
      setTab(router.query.type)
    }
  }, [router.isReady, router.pathname, router.query.q, router.query.type])

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus()
      setOpen(true)
    }
  }, [autoFocus])

  useEffect(() => {
    if (open) setRecent(readRecent())
  }, [open])

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setActiveIndex(-1)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  // ⌘K / Ctrl+K focuses search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (searchQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (searchQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [searchQuery.isError, searchQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  // Prefer tab that has results when the other is empty
  useEffect(() => {
    if (!debouncedQuery.trim() || loading) return
    const productCount = data.products?.length ?? 0
    const profileCount = data.profiles?.length ?? 0
    if (tab === 'products' && productCount === 0 && profileCount > 0) setTab('profiles')
    if (tab === 'profiles' && profileCount === 0 && productCount > 0) setTab('products')
  }, [debouncedQuery, loading, data.products, data.profiles, tab])

  useEffect(() => {
    setActiveIndex(-1)
  }, [tab, debouncedQuery])

  const items = useMemo(() => {
    if (!query.trim()) {
      return recent.map((term) => ({ kind: 'recent' as const, term }))
    }
    if (tab === 'products') {
      return (data.products ?? []).map((m) => ({ kind: 'product' as const, item: m }))
    }
    return (data.profiles ?? []).map((p) => ({ kind: 'profile' as const, item: p }))
  }, [query, recent, tab, data.products, data.profiles])

  const closeAndNotify = useCallback(() => {
    setOpen(false)
    setActiveIndex(-1)
    onNavigate?.()
  }, [onNavigate])

  const goToFullResults = useCallback(
    (term = query) => {
      const trimmed = term.trim()
      if (!trimmed) return
      pushRecent(trimmed)
      setRecent(readRecent())
      closeAndNotify()
      void router.push(`/search?q=${encodeURIComponent(trimmed)}&type=${tab}`)
    },
    [query, tab, router, closeAndNotify]
  )

  const activateIndex = (index: number) => {
    const entry = items[index]
    if (!entry) return
    if (entry.kind === 'recent') {
      setQuery(entry.term)
      goToFullResults(entry.term)
      return
    }
    pushRecent(query)
    closeAndNotify()
    if (entry.kind === 'product') {
      void router.push(`/products/${entry.item.slug ? entry.item.slug : entry.item.product_id}`)
    } else {
      void router.push(`/profile/${entry.item.username}`)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) setOpen(true)
      setActiveIndex((i) => Math.min(i + 1, items.length - 1))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0) activateIndex(activeIndex)
      else goToFullResults()
      return
    }
    if (e.key === 'Escape') {
      if (open) {
        setOpen(false)
        setActiveIndex(-1)
      } else {
        inputRef.current?.blur()
        onNavigate?.()
      }
    }
  }

  const hasAnyResult = (data.products?.length ?? 0) > 0 || (data.profiles?.length ?? 0) > 0
  const showPanel = open

  return (
    <div className={cn('relative w-full max-w-xl', className)} ref={containerRef}>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground sm:h-5 sm:w-5" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!open) setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search listings, sellers…"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          className={cn(
            'h-10 w-full rounded-xl border border-border bg-muted/40 pl-10 pr-20 text-sm text-foreground outline-none transition-colors sm:h-11 sm:text-base',
            'placeholder:text-muted-foreground',
            'hover:bg-muted/60 focus:border-sky-500/50 focus:bg-background focus:ring-2 focus:ring-sky-500/20'
          )}
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setActiveIndex(-1)
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground sm:inline-block">
              ⌘K
            </kbd>
          )}
        </div>
      </div>

      {showPanel && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute top-full z-40 mt-2 w-full overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl"
        >
          <div className="flex items-center gap-1.5 border-b border-border px-3 pt-3 pb-2">
            {(['products', 'profiles'] as Tab[]).map((t) => {
              const count =
                t === 'products' ? (data.total_product ?? 0) : (data.total_profile ?? 0)
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium capitalize transition-colors',
                    tab === t
                      ? 'bg-sky-500/15 text-sky-600'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {t === 'products' ? (
                    <Package className="h-3.5 w-3.5" />
                  ) : (
                    <UserRound className="h-3.5 w-3.5" />
                  )}
                  {t}
                  {query.trim() && !loading && count > 0 && (
                    <span className="text-xs opacity-70">{count > 99 ? '99+' : count}</span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="max-h-[min(60vh,420px)] overflow-y-auto px-2 py-2">
            {!query.trim() && recent.length === 0 && (
              <p className="px-2 py-8 text-center text-sm text-muted-foreground">
                Start typing to search products and profiles
              </p>
            )}

            {!query.trim() && recent.length > 0 && (
              <div className="mb-1 flex items-center justify-between px-2 py-1">
                <span className="text-xs font-medium text-muted-foreground">Recent</span>
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    clearRecent()
                    setRecent([])
                  }}
                >
                  Clear
                </button>
              </div>
            )}

            {query.trim() && !loading && !hasAnyResult && (
              <div className="px-2 py-8 text-center">
                <p className="text-sm text-muted-foreground">No results for “{query.trim()}”</p>
                <button
                  type="button"
                  onClick={() => goToFullResults()}
                  className="mt-2 text-sm font-medium text-sky-600 hover:text-sky-500"
                >
                  Search anyway →
                </button>
              </div>
            )}

            {items.map((entry, index) => {
              const active = index === activeIndex
              if (entry.kind === 'recent') {
                return (
                  <button
                    key={`recent-${entry.term}`}
                    id={`${listboxId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => activateIndex(index)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm transition-colors',
                      active ? 'bg-sky-500/10 text-foreground' : 'hover:bg-muted/70'
                    )}
                  >
                    <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{entry.term}</span>
                  </button>
                )
              }

              if (entry.kind === 'product') {
                const m = entry.item
                return (
                  <button
                    key={m.product_id}
                    id={`${listboxId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => activateIndex(index)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors',
                      active ? 'bg-sky-500/10' : 'hover:bg-muted/70'
                    )}
                  >
                    {m.images?.[0]?.src ? (
                      <RemoteImage
                        src={GetAbosolutePathByRelative(m.images[0].src)}
                        alt=""
                        width={36}
                        height={36}
                        className="h-9 w-9 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Package className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                    <span className="min-w-0 flex-1 truncate text-sm text-foreground">{m.title}</span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xs font-semibold leading-none text-foreground">
                        {m.product_type}
                      </span>
                      {m.tags && (
                        <span className="mt-0.5 block max-w-[7rem] truncate text-xs text-muted-foreground">
                          {m.tags}
                        </span>
                      )}
                    </span>
                  </button>
                )
              }

              const p = entry.item
              return (
                <button
                  key={p.uuid}
                  id={`${listboxId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => activateIndex(index)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors',
                    active ? 'bg-sky-500/10' : 'hover:bg-muted/70'
                  )}
                >
                  {p.avatar_url ? (
                    <RemoteImage
                      src={GetAbosolutePathByRelative(p.avatar_url, 'avatar')}
                      alt=""
                      width={36}
                      height={36}
                      className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                      <UserRound className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-foreground">{p.username}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      @{p.username}
                      {(() => {
                        const bio = toPlainSnippet(p.bio)
                        return bio ? ` · ${bio}` : ''
                      })()}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {query.trim() && (
            <div className="border-t border-border px-4 py-2.5">
              <button
                type="button"
                onClick={() => goToFullResults()}
                className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:text-sky-500"
              >
                See all results for “{query.trim()}”
                <span aria-hidden>→</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default HomeSearch
