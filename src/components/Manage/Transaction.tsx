import { useSnackPresistStore } from '@/lib'
import { useEffect, useMemo, useState } from 'react'
import { TransactionType } from '@/utils/types'
import { useManageTransactions } from '@/hooks/queries/useManage'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  BadgeDollarSign,
  ChevronRight,
  PackageOpen,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useShallow } from 'zustand/react/shallow'
import { FindChainNamesByChainids } from '@/utils/web3'
import {
  TransactionDetailDialog,
  currencySymbol,
  formatTime,
  getStatus,
  short,
} from './TransactionParts'

type StatusFilter = 'all' | 'success' | 'pending' | 'failed'
type SortKey = 'newest' | 'oldest' | 'amount_high' | 'amount_low'

function normalizeStatus(status?: string): Exclude<StatusFilter, 'all'> {
  const s = (status || '').toLowerCase()
  if (s === 'success') return 'success'
  if (s === 'pending') return 'pending'
  if (s === 'failed' || s === 'failure' || s === 'error') return 'failed'
  return 'pending'
}

const ManageTransaction = () => {
  const [currentTransaction, setCurrentTransaction] = useState<TransactionType>()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [chainFilter, setChainFilter] = useState<string>('all')
  const [currencyFilter, setCurrencyFilter] = useState<string>('all')
  const [sortKey, setSortKey] = useState<SortKey>('newest')
  const [query, setQuery] = useState('')

  const transactionsQuery = useManageTransactions()
  const transactions = useMemo(
    () => transactionsQuery.data ?? [],
    [transactionsQuery.data]
  )
  const loading = transactionsQuery.isLoading

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  useEffect(() => {
    if (transactionsQuery.isError) {
      showError(
        (transactionsQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactionsQuery.isError, transactionsQuery.error])

  const stats = useMemo(() => {
    const base = { all: transactions.length, success: 0, pending: 0, failed: 0 }
    for (const t of transactions) {
      base[normalizeStatus(t.transaction_status)] += 1
    }
    return base
  }, [transactions])

  const chainOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const t of transactions) {
      const id = t.blockchain?.chain_id
      if (!id) continue
      const key = String(id)
      if (!map.has(key)) {
        map.set(key, FindChainNamesByChainids(id) || `Chain ${id}`)
      }
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [transactions])

  const currencyOptions = useMemo(() => {
    const set = new Set<string>()
    for (const t of transactions) {
      const c = String(t.currency || '').trim()
      if (c) set.add(c)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [transactions])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = transactions.filter((item) => {
      const status = normalizeStatus(item.transaction_status)
      if (statusFilter !== 'all' && status !== statusFilter) return false

      if (chainFilter !== 'all' && String(item.blockchain?.chain_id ?? '') !== chainFilter) {
        return false
      }

      if (currencyFilter !== 'all' && String(item.currency || '') !== currencyFilter) {
        return false
      }

      if (!q) return true
      const bc = item.blockchain
      const hay = [
        String(item.transaction_id),
        item.amount,
        String(item.currency),
        item.gateway,
        item.source_name,
        item.transaction_model,
        item.message,
        bc?.hash,
        bc?.token,
        bc?.crypto_amount,
        bc?.from_address,
        bc?.to_address,
        bc?.address,
        FindChainNamesByChainids(bc?.chain_id),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })

    list.sort((a, b) => {
      if (sortKey === 'amount_high' || sortKey === 'amount_low') {
        const aAmt = Number(a.amount) || 0
        const bAmt = Number(b.amount) || 0
        return sortKey === 'amount_high' ? bAmt - aAmt : aAmt - bAmt
      }
      const aId = Number(a.transaction_id) || 0
      const bId = Number(b.transaction_id) || 0
      return sortKey === 'oldest' ? aId - bId : bId - aId
    })

    return list
  }, [transactions, statusFilter, chainFilter, currencyFilter, query, sortKey])

  const filterChips: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: stats.all },
    { id: 'success', label: 'Success', count: stats.success },
    { id: 'pending', label: 'Pending', count: stats.pending },
    { id: 'failed', label: 'Failed', count: stats.failed },
  ]

  const hasActiveFilters =
    statusFilter !== 'all' ||
    chainFilter !== 'all' ||
    currencyFilter !== 'all' ||
    query.trim().length > 0 ||
    sortKey !== 'newest'

  const clearFilters = () => {
    setStatusFilter('all')
    setChainFilter('all')
    setCurrencyFilter('all')
    setSortKey('newest')
    setQuery('')
  }

  // Drop stale chain/currency filters if data refreshed without them
  useEffect(() => {
    if (chainFilter !== 'all' && !chainOptions.some((c) => c.id === chainFilter)) {
      setChainFilter('all')
    }
  }, [chainOptions, chainFilter])

  useEffect(() => {
    if (currencyFilter !== 'all' && !currencyOptions.includes(currencyFilter)) {
      setCurrencyFilter('all')
    }
  }, [currencyOptions, currencyFilter])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <BadgeDollarSign className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">All Transactions</h3>
            <p className="text-xs text-muted-foreground">
              {loading
                ? 'Loading…'
                : `${filtered.length} shown · ${transactions.length} total`}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-xl"
          onClick={() => void transactionsQuery.refetch()}
          disabled={loading}
        >
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          <span className="hidden sm:inline">Refresh</span>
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

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap">
        <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hash, amount, token, address, or ID"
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

        <Select value={chainFilter} onValueChange={setChainFilter}>
          <SelectTrigger className="h-10 w-full rounded-xl border-border bg-card sm:w-[170px]">
            <SelectValue placeholder="Network" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All networks</SelectItem>
            {chainOptions.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={currencyFilter} onValueChange={setCurrencyFilter}>
          <SelectTrigger className="h-10 w-full rounded-xl border-border bg-card sm:w-[150px]">
            <SelectValue placeholder="Currency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All currencies</SelectItem>
            {currencyOptions.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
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
            <SelectItem value="amount_high">Amount ↓</SelectItem>
            <SelectItem value="amount_low">Amount ↑</SelectItem>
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

      {loading && transactions.length === 0 ? (
        <div className="flex flex-col gap-4" aria-busy>
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="flex flex-col gap-3 sm:gap-4">
          {filtered.map((item) => {
            const status = getStatus(item.transaction_status)
            const StatusIcon = status.icon
            const chainName = FindChainNamesByChainids(item.blockchain?.chain_id)
            const time = formatTime(item.blockchain?.block_timestamp)
            const symbol = currencySymbol(String(item.currency))

            return (
              <Card
                key={item.transaction_id}
                role="button"
                tabIndex={0}
                onClick={() => setCurrentTransaction(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setCurrentTransaction(item)
                  }
                }}
                className="cursor-pointer overflow-hidden rounded-2xl border-border shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
              >
                <CardContent className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-11 sm:w-11',
                      status.iconBg
                    )}
                  >
                    <StatusIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-base font-semibold tabular-nums sm:text-lg">
                        {symbol}
                        {item.amount}{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                          {String(item.currency)}
                        </span>
                      </p>
                      <span
                        className={cn(
                          'shrink-0 rounded-full border px-2 py-1 text-xs font-semibold',
                          status.className
                        )}
                      >
                        {status.label}
                      </span>
                    </div>

                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {item.blockchain?.crypto_amount} {item.blockchain?.token}
                      {chainName ? ` · ${chainName}` : ''}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span>{time || 'Awaiting confirmation'}</span>
                      {item.blockchain?.hash ? (
                        <span className="font-mono">{short(item.blockchain.hash, 8, 6)}</span>
                      ) : null}
                      <span className="hidden truncate sm:inline">#{item.transaction_id}</span>
                    </div>
                  </div>

                  <ChevronRight className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="font-semibold text-foreground">
            {transactions.length === 0 ? 'No transactions yet' : 'No matching transactions'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {transactions.length === 0
              ? 'Payments linked to your orders will show up here.'
              : 'Try another filter or search term.'}
          </p>
          {transactions.length > 0 ? (
            <Button
              className="mt-5 rounded-xl"
              variant="outline"
              type="button"
              onClick={clearFilters}
            >
              Reset filters
            </Button>
          ) : null}
        </div>
      )}

      <TransactionDetailDialog
        transaction={currentTransaction}
        onClose={() => setCurrentTransaction(undefined)}
        onCopyError={() => showError('Copy failed. Please copy it manually.')}
      />
    </div>
  )
}

export default ManageTransaction
