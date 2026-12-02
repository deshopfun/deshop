import { useEffect, useMemo, useState } from 'react'
import { useSnackPresistStore } from '@/lib'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeftRight, LineChart, RefreshCw, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CURRENCYS } from '@/packages/constants/currency'
import { RATE_QUOTE_ASSETS } from '@/packages/constants/rates'
import { useCryptoRates } from '@/hooks/queries/useCryptoRates'
import {
  formatPriceProvider,
  useCryptoPriceMeta,
} from '@/hooks/queries/useCryptoPriceMeta'
import { useUserSetting } from '@/hooks/queries/useUserSetting'
import { useShallow } from 'zustand/react/shallow'

function formatFiat(n: number, currency: string) {
  if (!Number.isFinite(n) || n === 0) return '—'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: n >= 1 ? 2 : 6,
    }).format(n)
  } catch {
    return `${n.toFixed(n >= 1 ? 2 : 6)} ${currency.toUpperCase()}`
  }
}

function formatCompact(n: number) {
  if (!Number.isFinite(n) || n === 0) return '—'
  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(n)
}

function formatCryptoAmount(n: number) {
  if (!Number.isFinite(n)) return '—'
  if (n === 0) return '0'
  if (n >= 1) return n.toFixed(6).replace(/\.?0+$/, '')
  return n.toFixed(8).replace(/\.?0+$/, '')
}

const ManageRates = () => {
  const settingQuery = useUserSetting()
  const preferred = settingQuery.data?.currency || 'USD'
  const [fiat, setFiat] = useState(preferred)
  const [query, setQuery] = useState('')
  const [assetId, setAssetId] = useState('bitcoin')
  const [cryptoAmount, setCryptoAmount] = useState('1')
  const [fiatAmount, setFiatAmount] = useState('')
  const [lastEdited, setLastEdited] = useState<'crypto' | 'fiat'>('crypto')

  const ratesQuery = useCryptoRates(fiat)
  const priceMetaQuery = useCryptoPriceMeta()
  const loading = ratesQuery.isLoading
  const rows = ratesQuery.data?.rows ?? []

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (preferred) setFiat(preferred)
  }, [preferred])

  useEffect(() => {
    if (ratesQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (ratesQuery.error as Error)?.message || 'Failed to load exchange rates'
      )
      setSnackOpen(true)
    }
  }, [ratesQuery.isError, ratesQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  const assetMeta = useMemo(() => {
    const map = new Map(RATE_QUOTE_ASSETS.map((a) => [a.id, a]))
    return map
  }, [])

  const selectedPrice = useMemo(() => {
    const row = rows.find((r) => r.id === assetId)
    return row?.price ?? 0
  }, [rows, assetId])

  useEffect(() => {
    if (!selectedPrice) {
      if (lastEdited === 'crypto') setFiatAmount('')
      return
    }
    if (lastEdited !== 'crypto') return
    const amt = Number(cryptoAmount)
    setFiatAmount(Number.isFinite(amt) ? String(Number((amt * selectedPrice).toFixed(6))) : '')
  }, [selectedPrice, cryptoAmount, lastEdited])

  useEffect(() => {
    if (!selectedPrice) {
      if (lastEdited === 'fiat') setCryptoAmount('')
      return
    }
    if (lastEdited !== 'fiat') return
    const amt = Number(fiatAmount)
    setCryptoAmount(
      Number.isFinite(amt) && selectedPrice > 0 ? formatCryptoAmount(amt / selectedPrice) : ''
    )
  }, [selectedPrice, fiatAmount, lastEdited])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) => {
      const meta = assetMeta.get(row.id)
      const hay = `${row.id} ${meta?.symbol ?? ''} ${meta?.name ?? ''}`.toLowerCase()
      return hay.includes(q)
    })
  }, [rows, query, assetMeta])

  const updatedLabel = ratesQuery.data?.updatedAt
    ? new Date(ratesQuery.data.updatedAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null

  const providerLabel = formatPriceProvider(priceMetaQuery.data?.source)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <LineChart className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Exchange Rates</h3>
            <p className="text-xs text-muted-foreground">
              {loading
                ? 'Loading…'
                : updatedLabel
                  ? `Live quotes · updated ${updatedLabel}`
                  : 'Fiat and crypto market quotes'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="border-sky-500/20 bg-sky-500/10 text-sky-700 hover:bg-sky-500/10">
            {priceMetaQuery.isLoading ? 'Provider…' : providerLabel}
          </Badge>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-xl"
            onClick={() => {
              void ratesQuery.refetch()
              void priceMetaQuery.refetch()
            }}
            disabled={loading || ratesQuery.isFetching}
          >
            <RefreshCw className={cn('h-4 w-4', ratesQuery.isFetching && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-border">
        <CardContent className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-sky-600" />
            <div>
              <h4 className="text-sm font-semibold text-foreground">Converter</h4>
              <p className="text-xs text-muted-foreground">
                Convert between crypto and your selected fiat
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.1fr_auto_1.1fr]">
            <div className="space-y-2 rounded-xl border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Crypto
                </span>
                <Select value={assetId} onValueChange={setAssetId}>
                  <SelectTrigger className="h-8 w-[140px] rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RATE_QUOTE_ASSETS.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.symbol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input
                inputMode="decimal"
                value={cryptoAmount}
                onChange={(e) => {
                  setLastEdited('crypto')
                  setCryptoAmount(e.target.value)
                }}
                className="h-11 rounded-xl text-base font-semibold tabular-nums"
                placeholder="0"
              />
            </div>

            <div className="hidden items-center justify-center md:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
                <ArrowLeftRight className="h-4 w-4" />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Fiat
                </span>
                <Select value={fiat} onValueChange={setFiat}>
                  <SelectTrigger className="h-8 w-[120px] rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCYS.map((c) => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input
                inputMode="decimal"
                value={fiatAmount}
                onChange={(e) => {
                  setLastEdited('fiat')
                  setFiatAmount(e.target.value)
                }}
                className="h-11 rounded-xl text-base font-semibold tabular-nums"
                placeholder="0"
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            1 {assetMeta.get(assetId)?.symbol ?? '—'} ≈{' '}
            <span className="font-medium text-foreground">
              {formatFiat(selectedPrice, fiat)}
            </span>
          </p>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search assets"
          className="h-10 rounded-xl border-border bg-card pl-9"
        />
      </div>

      {loading && rows.length === 0 ? (
        <div className="flex flex-col gap-3" aria-busy>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl border border-border bg-muted" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border">
          <div className="hidden grid-cols-[1.4fr_1fr_0.8fr_1fr] gap-3 border-b border-border bg-muted/40 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
            <span>Asset</span>
            <span className="text-right">Price ({fiat})</span>
            <span className="text-right">24h</span>
            <span className="text-right">Market cap</span>
          </div>
          <div className="divide-y divide-border bg-card">
            {filtered.map((row) => {
              const meta = assetMeta.get(row.id)
              const up = row.change24h >= 0
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => {
                    setAssetId(row.id)
                    setLastEdited('crypto')
                  }}
                  className={cn(
                    'grid w-full grid-cols-1 gap-1 px-4 py-3 text-left transition-colors hover:bg-muted/40 sm:grid-cols-[1.4fr_1fr_0.8fr_1fr] sm:items-center sm:gap-3',
                    assetId === row.id && 'bg-sky-500/5'
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {meta?.name ?? row.id}
                    </p>
                    <p className="text-xs text-muted-foreground">{meta?.symbol ?? row.id}</p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums text-foreground sm:text-right">
                    {formatFiat(row.price, fiat)}
                  </p>
                  <p
                    className={cn(
                      'text-sm font-medium tabular-nums sm:text-right',
                      up ? 'text-emerald-600' : 'text-red-600'
                    )}
                  >
                    {Number.isFinite(row.change24h)
                      ? `${up ? '+' : ''}${row.change24h.toFixed(2)}%`
                      : '—'}
                  </p>
                  <p className="text-sm tabular-nums text-muted-foreground sm:text-right">
                    {formatCompact(row.marketCap)}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
          <p className="font-semibold text-foreground">No matching assets</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another search term.</p>
        </div>
      )}
    </div>
  )
}

export default ManageRates
