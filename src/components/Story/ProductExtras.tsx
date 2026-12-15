import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Heart,
  Package,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { cn } from '@/lib/utils'
import type {
  ProductFaqType,
  ProductHighlightType,
  ProductSpecType,
  ProductStoryCompareType,
  ProductStoryPeerType,
  ProductStoryStatsType,
} from '@/utils/types'

function formatMoney(currency: string | undefined, value?: string) {
  const amount = (value || '').trim()
  if (!amount || amount === '0') return '—'
  const code = (currency || 'USD').toUpperCase()
  return `${code} ${amount}`
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof TrendingUp
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
          <Icon className="h-4 w-4" />
        </span>
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function StoryTractionSection({
  stats,
  productTitle,
}: {
  stats?: ProductStoryStatsType
  productTitle?: string
}) {
  if (!stats) return null

  return (
    <section id="traction" className="scroll-mt-28 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Traction & popularity
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Live marketplace signals for {productTitle || 'this product'}.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCard
          icon={ShoppingBag}
          label="Orders"
          value={String(stats.order_count ?? 0)}
          hint={`${stats.paid_order_count ?? 0} paid`}
        />
        <MetricCard
          icon={Package}
          label="Units sold"
          value={String(stats.units_sold ?? 0)}
        />
        <MetricCard
          icon={TrendingUp}
          label="Volume"
          value={formatMoney(stats.currency, stats.trading_volume)}
          hint="Confirmed payments"
        />
        <MetricCard
          icon={Star}
          label="Rating"
          value={
            Number(stats.rating_count) > 0
              ? `${stats.rating_average || '0'}`
              : '—'
          }
          hint={`${stats.review_count ?? 0} reviews`}
        />
        <MetricCard
          icon={Heart}
          label="Saved"
          value={String(stats.collect_count ?? 0)}
          hint="Buyer wishlists"
        />
        <MetricCard
          icon={BadgeCheck}
          label={stats.is_promote === 'true' ? 'Placement' : 'From'}
          value={
            stats.is_promote === 'true'
              ? 'Featured'
              : formatMoney(stats.currency, stats.starting_price)
          }
          hint={
            stats.is_promote === 'true'
              ? 'Guide listing · open product for plans'
              : 'Listed price'
          }
        />
      </div>
    </section>
  )
}

export function StoryCompareSection({
  stats,
  compare,
}: {
  stats?: ProductStoryStatsType
  compare?: ProductStoryCompareType
}) {
  if (!stats || !compare || !(compare.featured_count > 0)) return null

  const rows = [
    {
      label: 'Orders',
      yours: String(stats.order_count ?? 0),
      featured: compare.featured_avg_orders || '0',
      better:
        Number(stats.order_count) >= Number(compare.featured_avg_orders || 0),
    },
    {
      label: 'Avg rating',
      yours: Number(stats.rating_count) > 0 ? stats.rating_average || '0' : '—',
      featured: compare.featured_avg_rating || '0',
      better:
        Number(stats.rating_average || 0) >= Number(compare.featured_avg_rating || 0),
    },
    {
      label: 'Saves',
      yours: String(stats.collect_count ?? 0),
      featured: compare.featured_avg_collects || '0',
      better:
        Number(stats.collect_count) >= Number(compare.featured_avg_collects || 0),
    },
    {
      label: stats.is_promote === 'true' ? 'Listing type' : 'Starting price',
      yours:
        stats.is_promote === 'true'
          ? 'Featured guide'
          : formatMoney(stats.currency, stats.starting_price),
      featured: 'Featured avg',
      better: null as boolean | null,
    },
  ]

  return (
    <section id="compare" className="scroll-mt-28 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            vs Featured products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Compared with {compare.featured_count} featured listings
            {stats.is_promote === 'true' ? ' (this product is also featured)' : ''}.
          </p>
        </div>
        {stats.is_promote === 'true' ? (
          <Badge className="rounded-full bg-amber-500/15 text-amber-700 hover:bg-amber-500/15">
            Featured
          </Badge>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border">
        <div className="grid grid-cols-3 gap-2 border-b border-border bg-muted/40 px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <span>Metric</span>
          <span>This product</span>
          <span>Featured avg</span>
        </div>
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-3 gap-2 border-b border-border px-4 py-3.5 text-sm last:border-b-0"
          >
            <span className="font-medium text-muted-foreground">{row.label}</span>
            <span
              className={cn(
                'font-semibold text-foreground',
                row.better === true && 'text-emerald-600',
                row.better === false && 'text-foreground'
              )}
            >
              {row.yours}
            </span>
            <span className="text-muted-foreground">{row.featured}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function StoryFeaturedPeersSection({
  peers,
}: {
  peers?: ProductStoryPeerType[]
}) {
  if (!peers?.length) return null

  return (
    <section id="featured-peers" className="scroll-mt-28 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Similar featured products
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Explore other promoted listings buyers are checking out.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {peers.map((p) => {
          const img = p.image ? GetAbosolutePathByRelative(p.image) : ''
          return (
            <Link
              key={p.product_id}
              href={`/products/${p.slug || p.product_id}`}
              className="group flex gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-sky-500/40 hover:bg-sky-500/5"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                {img ? (
                  <RemoteImage
                    src={img}
                    alt={p.title}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <Package className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground group-hover:text-sky-600">
                  {p.title}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Featured guide
                  {Number(p.rating_count) > 0
                    ? ` · ${p.rating_average}★ (${p.rating_count})`
                    : ''}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {p.order_count} orders
                </p>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export function StoryAboutSection({
  html,
  productTitle,
}: {
  html?: string
  productTitle?: string
}) {
  const [expanded, setExpanded] = useState(false)
  if (!html?.trim()) return null
  const long = html.length > 900

  return (
    <section id="product-about" className="scroll-mt-28 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          About {productTitle || 'the product'}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Product overview from the seller listing.
        </p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className={cn('relative', long && !expanded && 'max-h-80 overflow-hidden')}>
          <div
            className={cn(
              'prose prose-sm max-w-none prose-neutral dark:prose-invert',
              'prose-headings:font-semibold prose-a:text-sky-500 prose-a:no-underline hover:prose-a:underline'
            )}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          {long && !expanded ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-card to-transparent" />
          ) : null}
        </div>
        {long ? (
          <button
            type="button"
            className="mt-4 text-sm font-medium text-sky-600 hover:underline"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? 'Show less' : 'Read full product intro'}
          </button>
        ) : null}
      </div>
    </section>
  )
}

export function StoryHighlightsSection({ items }: { items?: ProductHighlightType[] }) {
  if (!items?.length) return null
  return (
    <section id="highlights" className="scroll-mt-28 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">Highlights</h2>
        <p className="mt-1 text-sm text-muted-foreground">Why buyers choose this product.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((h, i) => (
          <div
            key={`${h.title}-${i}`}
            className="flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sky-500">
              <Check className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{h.title}</p>
              {h.description ? (
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {h.description}
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function StorySpecsSection({ items }: { items?: ProductSpecType[] }) {
  if (!items?.length) return null
  return (
    <section id="specs" className="scroll-mt-28 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">Specifications</h2>
        <p className="mt-1 text-sm text-muted-foreground">Key product details at a glance.</p>
      </div>
      <dl className="overflow-hidden rounded-2xl border border-border">
        {items.map((s, i) => (
          <div
            key={`${s.label}-${i}`}
            className={cn(
              'grid grid-cols-3 gap-3 px-4 py-3.5 text-sm sm:grid-cols-4',
              i % 2 === 0 ? 'bg-muted/40' : 'bg-card',
              i > 0 && 'border-t border-border'
            )}
          >
            <dt className="col-span-1 font-medium text-muted-foreground">{s.label}</dt>
            <dd className="col-span-2 break-words leading-relaxed text-foreground sm:col-span-3">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function StoryFaqSection({ items }: { items?: ProductFaqType[] }) {
  const [open, setOpen] = useState<number | null>(0)
  if (!items?.length) return null

  return (
    <section id="faq" className="scroll-mt-28 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Frequently asked questions
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Common questions about this product.
        </p>
      </div>
      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
        {items.map((f, i) => {
          const isOpen = open === i
          return (
            <div key={`${f.question}-${i}`} className={cn(isOpen && 'bg-muted/30')}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/50"
              >
                <span className="text-sm font-semibold text-foreground">{f.question}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                    isOpen && 'rotate-180 text-sky-500'
                  )}
                />
              </button>
              {isOpen ? (
                <p className="whitespace-pre-line px-4 pb-4 text-sm leading-relaxed text-muted-foreground">
                  {f.answer}
                </p>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function StoryProductCta({
  href,
  title,
  startingPrice,
  currency,
  isPromote,
}: {
  href: string
  title?: string
  startingPrice?: string
  currency?: string
  isPromote?: string
}) {
  const featured = isPromote === 'true'
  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border p-5 sm:p-6',
        featured
          ? 'border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-card to-card'
          : 'border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-card to-card'
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={cn(
                'text-xs font-medium uppercase tracking-wide',
                featured ? 'text-amber-700 dark:text-amber-300' : 'text-sky-600'
              )}
            >
              {featured ? 'Featured guide' : 'Ready to buy'}
            </p>
            {featured ? (
              <Badge className="rounded-full bg-amber-500/15 text-amber-700 hover:bg-amber-500/15">
                Featured
              </Badge>
            ) : null}
          </div>
          <h2 className="mt-2 truncate text-xl font-semibold tracking-tight text-foreground">
            {title || 'View product on DeShop'}
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            {featured
              ? 'Compare plans · open official pricing from the listing'
              : `Crypto checkout · digital delivery${
                  startingPrice ? ` · from ${formatMoney(currency, startingPrice)}` : ''
                }`}
          </p>
        </div>
        <Link href={href} className="shrink-0">
          <Button
            className={cn(
              'h-11 w-full gap-2 text-white sm:w-auto',
              featured
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-sky-500 hover:bg-sky-600'
            )}
          >
            <ShoppingBag className="h-4 w-4" />
            {featured ? 'Open listing' : 'View product'}
          </Button>
        </Link>
      </div>
    </section>
  )
}
