import { useEffect, useMemo, useState } from 'react'
import { useSnackPresistStore } from '@/lib'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Package, Plus, ExternalLink, PackageOpen, Search, X, Pin } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import Link from 'next/link'
import { useManageProducts, useToggleProfilePin } from '@/hooks/queries/useManage'
import { getErrorMessage } from '@/utils/http/toUserMessage'

type StatusFilter = 'all' | 'active' | 'draft' | 'archived'
type SortKey = 'newest' | 'oldest' | 'title'

const statusConfig: Record<string, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  archived: { label: 'Archived', className: 'bg-sky-500/10 text-sky-600 border-sky-500/20' },
  draft: { label: 'Draft', className: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
}

const ManageProduct = () => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [sortKey, setSortKey] = useState<SortKey>('newest')
  const [query, setQuery] = useState('')

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const productsQuery = useManageProducts()
  const togglePin = useToggleProfilePin()
  const products = productsQuery.data ?? []
  const loading = productsQuery.isLoading

  useEffect(() => {
    if (productsQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (productsQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [productsQuery.isError, productsQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  const stats = useMemo(() => {
    const base = { all: products.length, active: 0, draft: 0, archived: 0 }
    for (const item of products) {
      const status = (item.product_status || 'draft') as Exclude<StatusFilter, 'all'>
      if (status in base) base[status] += 1
    }
    return base
  }, [products])

  const productTypes = useMemo(() => {
    const set = new Set<string>()
    for (const item of products) {
      const t = item.product_type?.trim()
      if (t) set.add(t)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [products])

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter((item) => {
      const status = item.product_status || 'draft'
      if (statusFilter !== 'all' && status !== statusFilter) return false
      if (typeFilter !== 'all' && (item.product_type || '') !== typeFilter) return false
      if (!q) return true
      const hay = [item.title, item.slug, item.product_type, item.tags, item.vendor]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })

    list.sort((a, b) => {
      if (sortKey === 'title') {
        return (a.title || '').localeCompare(b.title || '')
      }
      const aTime = Number(a.update_time || a.create_time || 0)
      const bTime = Number(b.update_time || b.create_time || 0)
      return sortKey === 'oldest' ? aTime - bTime : bTime - aTime
    })

    return list
  }, [products, statusFilter, typeFilter, query, sortKey])

  const filterChips: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: stats.all },
    { id: 'active', label: 'Active', count: stats.active },
    { id: 'draft', label: 'Draft', count: stats.draft },
    { id: 'archived', label: 'Archived', count: stats.archived },
  ]

  const hasActiveFilters =
    statusFilter !== 'all' || typeFilter !== 'all' || query.trim().length > 0 || sortKey !== 'newest'

  const clearFilters = () => {
    setStatusFilter('all')
    setTypeFilter('all')
    setSortKey('newest')
    setQuery('')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Package className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">All Products</h3>
            <p className="text-xs text-muted-foreground">
              {loading
                ? 'Loading…'
                : `${filteredProducts.length} shown · ${products.length} total`}
            </p>
          </div>
        </div>
        <Button className="h-9 gap-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600" asChild>
          <Link href="/create">
            <Plus className="h-4 w-4" /> New Product
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {filterChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setStatusFilter(chip.id)}
            className={cn(
              'rounded-xl border px-3 py-2.5 text-left transition-colors',
              statusFilter === chip.id
                ? 'border-sky-500/40 bg-sky-500/10'
                : 'border-border bg-card hover:bg-muted/40'
            )}
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {chip.label}
            </p>
            <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">{chip.count}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, tags, type, or slug"
            className="h-10 rounded-xl border-border bg-card pl-9 pr-9"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => setQuery('')}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-10 w-full rounded-xl border-border bg-card sm:w-[180px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {productTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
          <SelectTrigger className="h-10 w-full rounded-xl border-border bg-card sm:w-[160px]">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="oldest">Oldest</SelectItem>
            <SelectItem value="title">Title A–Z</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            className="h-10 shrink-0 rounded-xl text-muted-foreground"
            onClick={clearFilters}
          >
            Reset
          </Button>
        ) : null}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((item, index) => {
            const status = statusConfig[item.product_status ?? 'draft'] ?? statusConfig.draft
            return (
              <Link
                key={item.product_id ?? index}
                href={`/products/${item.slug || item.product_id}`}
                className="block"
              >
                <Card className="group h-full overflow-hidden rounded-2xl border-border transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                  <div className="relative h-44 overflow-hidden bg-muted">
                    <RemoteImage
                      src={GetAbosolutePathByRelative(item.images?.[0]?.src)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute right-2 top-2 flex flex-col items-end gap-1">
                      <span
                        className={cn(
                          'rounded-full border px-2 py-1 text-xs font-semibold',
                          status.className
                        )}
                      >
                        {status.label}
                      </span>
                      {item.profile_pinned ? (
                        <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                          Pinned
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <CardContent className="flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 flex-1 text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      {item.product_type ? (
                        <Badge className="shrink-0 border-sky-500/20 bg-sky-500/10 text-xs text-sky-600">
                          {item.product_type}
                        </Badge>
                      ) : null}
                    </div>

                    {item.tags && (
                      <div className="flex flex-wrap gap-1">
                        {item.tags
                          .split(',')
                          .map((tag) => tag.trim())
                          .filter(Boolean)
                          .slice(0, 3)
                          .map((tag, i) => (
                            <span
                              key={`${tag}-${i}`}
                              className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        {item.tags.split(',').filter((t) => t.trim()).length > 3 && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                            +{item.tags.split(',').filter((t) => t.trim()).length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-xs text-sky-600 opacity-0 transition-opacity group-hover:opacity-100">
                        <ExternalLink className="h-3 w-3" />
                        View product
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 gap-1 rounded-lg text-xs"
                        disabled={togglePin.isPending}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          void (async () => {
                            try {
                              await togglePin.mutateAsync({
                                product_id: item.product_id,
                                profile_pinned: !item.profile_pinned,
                              })
                              setSnackSeverity('success')
                              setSnackMessage(
                                item.profile_pinned ? 'Unpinned from storefront' : 'Pinned on storefront'
                              )
                              setSnackOpen(true)
                            } catch (err) {
                              setSnackSeverity('error')
                              setSnackMessage(getErrorMessage(err, 'Pin update failed'))
                              setSnackOpen(true)
                            }
                          })()
                        }}
                      >
                        <Pin className="h-3 w-3" />
                        {item.profile_pinned ? 'Unpin' : 'Pin'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="font-semibold text-foreground">
            {products.length === 0 ? 'No products yet' : 'No matching products'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length === 0
              ? 'Create your first product and start selling.'
              : 'Try another filter or search term.'}
          </p>
          {products.length === 0 ? (
            <Button className="mt-5 gap-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600" asChild>
              <Link href="/create">
                <Plus className="h-4 w-4" /> Create Product
              </Link>
            </Button>
          ) : (
            <Button
              className="mt-5 rounded-xl"
              variant="outline"
              type="button"
              onClick={clearFilters}
            >
              Reset filters
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export default ManageProduct
