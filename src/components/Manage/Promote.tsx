import { useMemo, useState, type ReactNode } from 'react'
import { useRouter } from 'next/router'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Coins,
  ExternalLink,
  LayoutGrid,
  Loader2,
  Megaphone,
  MousePointerClick,
  Radio,
  Rocket,
  Share2,
  Sparkles,
  Store,
  TicketPercent,
  Trash2,
} from 'lucide-react'
import { ZoneSwitcher } from '@/components/Manage/ZoneSwitcher'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useManageProducts } from '@/hooks/queries/useManage'
import {
  useActivateBoost,
  useBuyCreditPack,
  useCreateCoupon,
  useDeleteCoupon,
  useDeleteStoreCollection,
  useExtendBoost,
  useMyCoupons,
  useMyStoreCollections,
  usePromoteClickStats,
  usePromoteDashboard,
  useReferralDashboard,
  useUpsertStoreCollection,
} from '@/hooks/queries/usePromote'
import { useAIPromoteDiagnose } from '@/hooks/queries/useAI'
import { useUserSetting } from '@/hooks/queries/useUserSetting'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { AccountBadge } from '@/components/AccountBadge'

type PromoteZone = 'onsite' | 'offsite'

const Card = ({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) => (
  <section className={cn('rounded-2xl border border-border bg-card p-4 sm:p-5', className)}>
    {children}
  </section>
)

const ManagePromote = () => {
  const router = useRouter()
  const dash = usePromoteDashboard(true)
  const referral = useReferralDashboard(true)
  const collectionsQuery = useMyStoreCollections(true)
  const couponsQuery = useMyCoupons(true)
  const productsQuery = useManageProducts(true)
  const buyPack = useBuyCreditPack()
  const activate = useActivateBoost()
  const extendBoost = useExtendBoost()
  const upsertCollection = useUpsertStoreCollection()
  const deleteCollection = useDeleteStoreCollection()
  const createCoupon = useCreateCoupon()
  const deleteCoupon = useDeleteCoupon()

  const [zone, setZone] = useState<PromoteZone>('onsite')
  const [selectedProductId, setSelectedProductId] = useState<string>('')
  const [funnelProductId, setFunnelProductId] = useState<string>('')
  const [collectionTitle, setCollectionTitle] = useState('')
  const [collectionSlug, setCollectionSlug] = useState('')
  const [collectionDescription, setCollectionDescription] = useState('')
  const [collectionSelectedIds, setCollectionSelectedIds] = useState<number[]>([])
  const settingQuery = useUserSetting(true)
  const myUsername = settingQuery.data?.username || ''
  const [diagnoseTips, setDiagnoseTips] = useState<string[]>([])
  const [diagnoseScore, setDiagnoseScore] = useState<number | null>(null)
  const [couponCode, setCouponCode] = useState('')
  const [couponType, setCouponType] = useState<'fixed' | 'percent'>('percent')
  const [couponAmount, setCouponAmount] = useState('10')
  const [couponProductId, setCouponProductId] = useState<string>('all')
  const [couponMaxUses, setCouponMaxUses] = useState('0')
  const [couponMinSubtotal, setCouponMinSubtotal] = useState('')
  const [couponDays, setCouponDays] = useState('30')

  const funnelPid = Number(funnelProductId) || 0
  const clickStats = usePromoteClickStats(funnelPid, funnelPid > 0 && zone === 'offsite')
  const diagnose = useAIPromoteDiagnose()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }
  const showSuccess = (msg: string) => {
    setSnackSeverity('success')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const data = dash.data
  const packsReady =
    Boolean(data?.official_payable) &&
    (data?.packs ?? []).some((p) => p.product_id && p.seller_uuid)
  const activeProducts = useMemo(
    () => (productsQuery.data ?? []).filter((p) => p.product_status === 'active'),
    [productsQuery.data]
  )

  if (dash.isLoading) {
    return (
      <div className="flex min-h-[20vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Loading promote…</span>
      </div>
    )
  }

  if (dash.isError) {
    return (
      <div className="rounded-2xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
        {getErrorMessage(dash.error, 'Failed to load promote dashboard')}
      </div>
    )
  }

  const boostsEnabled = !!data?.enabled
  const isOnsite = zone === 'onsite'

  if (!data) {
    return (
      <div className="rounded-2xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
        Promote dashboard unavailable.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {!boostsEnabled ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-4 text-sm">
          <p className="font-semibold text-foreground">Paid Explore boosts are disabled on this server</p>
          <p className="mt-1 text-muted-foreground">
            Coupons and campaign share links below still work. Credit packs and aisle boosts stay off
            until an admin sets <code className="rounded bg-muted px-1">promote.enabled</code>. See{' '}
            <Link href="/docs/fees" className="text-sky-600 underline dark:text-sky-400">
              Fees
            </Link>
            .
          </p>
        </div>
      ) : null}

      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <Megaphone className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Promote</h3>
              <p className="mt-0.5 max-w-xl text-sm text-muted-foreground">
                Optional advertising — not a platform commission. Coupons and campaign links are
                always available here.
              </p>
            </div>
          </div>
          {boostsEnabled ? (
            <div className="rounded-2xl border border-sky-500/20 bg-sky-500/10 px-4 py-3 text-right">
              <p className="text-[11px] font-medium uppercase tracking-wide text-sky-700 dark:text-sky-300">
                Balance
              </p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {data.balance.toLocaleString()}
                <span className="ml-1 text-sm font-medium text-muted-foreground">credits</span>
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <ZoneSwitcher
        value={zone}
        onChange={setZone}
        options={[
          {
            id: 'onsite',
            label: 'On-site',
            icon: LayoutGrid,
            accent: 'sky',
            description: 'Credits, Explore boosts, and storefront collections on Deshop.',
          },
          {
            id: 'offsite',
            label: 'Off-site',
            icon: Share2,
            accent: 'violet',
            description: 'Share kits, campaign links, outbound funnel, and channel broadcasts.',
          },
        ]}
      />

      {isOnsite ? (
        <div className="flex flex-col gap-4">
          {boostsEnabled ? (
            <>
          <Card>
            <h4 className="text-sm font-semibold text-foreground">Activity summary</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Credit ledger totals — not impressions or ROI estimates.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Earned', value: data.stats?.credits_earned ?? 0 },
                { label: 'Purchased', value: data.stats?.credits_purchased ?? 0 },
                { label: 'Spent on boosts', value: data.stats?.credits_spent ?? 0 },
                {
                  label: 'Active / ending soon',
                  value: `${data.stats?.active_boosts ?? 0} / ${data.stats?.ending_soon ?? 0}`,
                },
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="rounded-xl border border-border bg-muted/20 px-3 py-2.5"
                >
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    {cell.label}
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                    {cell.value}
                  </p>
                </div>
              ))}
            </div>
            {(data.stats?.lifetime_boosts ?? 0) > 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Lifetime: {data.stats?.lifetime_boosts} boosts · {data.stats?.lifetime_spend}{' '}
                credits spent
              </p>
            ) : null}
          </Card>

          <Card>
            <h4 className="text-sm font-semibold text-foreground">How to earn</h4>
            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              {(data.earn_tips ?? []).map((tip) => (
                <li key={tip} className="flex gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Coins className="h-4 w-4 text-sky-600" />
              <h4 className="text-sm font-semibold text-foreground">Buy credits</h4>
              {data.official_username ? (
                <Link
                  href={`/profile/${data.official_username}`}
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-sky-600"
                >
                  Sold by @{data.official_username}
                  <AccountBadge type="official" compact />
                </Link>
              ) : null}
            </div>
            {data.payment_hint ? (
              <p className="mb-4 text-xs text-muted-foreground">{data.payment_hint}</p>
            ) : null}

            {!packsReady ? (
              <p className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                Official store is not ready for checkout. Log in as{' '}
                <span className="font-medium text-foreground">
                  @{data.official_username || 'deshop'}
                </span>
                , open Manage → Wallet, bind at least one monitored payout address, then refresh.
              </p>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-3">
              {(data.packs ?? []).map((pack) => (
                <div
                  key={pack.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">{pack.label}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {pack.credits} credits · ${pack.price_usd} USD
                    </p>
                  </div>
                  <Button
                    className="mt-auto h-9 rounded-xl"
                    disabled={buyPack.isPending || !pack.product_id}
                    onClick={async () => {
                      try {
                        const res = await buyPack.mutateAsync(pack.id)
                        showSuccess('Order created — continue on the payment page')
                        void router.push(`/payment/${res.order_id}`)
                      } catch (e) {
                        showError(getErrorMessage(e, 'Purchase failed'))
                      }
                    }}
                  >
                    {buyPack.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Buy pack'}
                  </Button>
                </div>
              ))}
            </div>

            {(data.pending_buys ?? []).length > 0 ? (
              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Pending purchases
                </p>
                {data.pending_buys.map((buy) => (
                  <div
                    key={buy.order_id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {buy.pack_id} · {buy.credits} credits · ${buy.price_usd}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Order #{buy.order_id} · await payment
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      className="h-9 gap-1.5 rounded-xl"
                      onClick={() => void router.push(buy.order_url || `/payment/${buy.order_id}`)}
                    >
                      Pay
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>

          <Card>
            <div className="mb-4 flex items-center gap-2">
              <Rocket className="h-4 w-4 text-sky-600" />
              <h4 className="text-sm font-semibold text-foreground">Activate Explore boost</h4>
            </div>
            <div className="mb-4 rounded-xl border border-sky-500/20 bg-sky-500/5 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground">After you activate</p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li>
                  Extra rank weight in <span className="text-foreground">Explore</span> (and aisle
                  for aisle boosts) for the pack duration.
                </li>
                <li>
                  Buyers may see a <span className="text-foreground">Boosted</span> badge — paid
                  placement, not a quality seal.
                </li>
                <li>
                  Does <span className="text-foreground">not</span> turn on Featured / Guides (
                  <code className="rounded bg-muted px-1">is_promote</code>).
                </li>
                <li>Aisle slots are limited (max 5 active per category).</li>
                <li>
                  Story / Updates packs prioritize the Home Stories and Product pulse rails
                  (limited slots).
                </li>
              </ul>
            </div>
            <div className="mb-4 max-w-md space-y-2">
              <label className="text-xs font-medium text-foreground">Product</label>
              <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                <SelectTrigger className="h-10 rounded-xl">
                  <SelectValue placeholder="Select an active listing" />
                </SelectTrigger>
                <SelectContent>
                  {activeProducts.map((p) => (
                    <SelectItem key={p.product_id} value={String(p.product_id)}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {(data.offers ?? []).map((offer) => (
                <div
                  key={offer.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">{offer.label}</p>
                      <Badge variant="secondary" className="text-[10px]">
                        {offer.kind}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {offer.description}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {offer.credits} credits · weight +{offer.weight} · {offer.duration_h}h
                    </p>
                  </div>
                  <Button
                    className="mt-auto h-9 rounded-xl"
                    disabled={activate.isPending || !selectedProductId}
                    onClick={async () => {
                      try {
                        await activate.mutateAsync({
                          offer_id: offer.id,
                          product_id: Number(selectedProductId),
                        })
                        showSuccess('Boost activated')
                      } catch (e) {
                        showError(getErrorMessage(e, 'Boost failed'))
                      }
                    }}
                  >
                    {activate.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Activate'}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h4 className="text-sm font-semibold text-foreground">Active boosts</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Extend adds 48h for 20 credits on the strongest active boost for that listing.
            </p>
            {(data.active_boosts ?? []).length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No active boosts.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
                {data.active_boosts.map((b) => (
                  <li
                    key={`${b.product_id}-${b.ends_at}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      {b.slug ? (
                        <Link
                          href={`/products/${b.slug}`}
                          className="font-medium text-foreground hover:text-sky-600"
                        >
                          {b.title || b.product_id}
                        </Link>
                      ) : (
                        <span className="font-medium">{b.title || b.product_id}</span>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {b.boost_kind} · +{b.weight} · ends {new Date(b.ends_at).toLocaleString()}
                        {b.ends_at > Date.now()
                          ? ` · ${Math.max(1, Math.ceil((b.ends_at - Date.now()) / 3600000))}h left`
                          : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="outline">{b.credits_paid} credits</Badge>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg"
                        disabled={extendBoost.isPending || b.ends_at <= Date.now()}
                        onClick={async () => {
                          try {
                            await extendBoost.mutateAsync(b.product_id)
                            showSuccess('Boost extended +48h')
                          } catch (e) {
                            showError(getErrorMessage(e, 'Extend failed'))
                          }
                        }}
                      >
                        {extendBoost.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          'Extend'
                        )}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
            </>
          ) : null}

          <Card>
            <div className="mb-1 flex items-center gap-2">
              <TicketPercent className="h-4 w-4 text-sky-600" />
              <h4 className="text-sm font-semibold text-foreground">Coupon codes</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              Buyers enter the code at checkout. Fixed amount or percent off the item subtotal —
              store-wide or limited to one listing.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Code</label>
                <input
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm uppercase tracking-wide"
                  placeholder="SAVE10"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Type</label>
                <Select
                  value={couponType}
                  onValueChange={(v) => setCouponType(v as 'fixed' | 'percent')}
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">Percent off</SelectItem>
                    <SelectItem value="fixed">Fixed amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  {couponType === 'percent' ? 'Percent' : 'Amount'}
                </label>
                <input
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  value={couponAmount}
                  onChange={(e) => setCouponAmount(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Applies to</label>
                <Select value={couponProductId} onValueChange={setCouponProductId}>
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Whole store" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Whole store</SelectItem>
                    {activeProducts.map((p) => (
                      <SelectItem key={p.product_id} value={String(p.product_id)}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Max uses (0 = unlimited)
                </label>
                <input
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  value={couponMaxUses}
                  onChange={(e) => setCouponMaxUses(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Valid days</label>
                <input
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  value={couponDays}
                  onChange={(e) => setCouponDays(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-foreground">
                  Min subtotal (optional)
                </label>
                <input
                  className="h-10 w-full max-w-md rounded-xl border border-input bg-background px-3 text-sm"
                  placeholder="0"
                  value={couponMinSubtotal}
                  onChange={(e) => setCouponMinSubtotal(e.target.value)}
                />
              </div>
            </div>
            <Button
              className="mt-3 h-9 rounded-xl"
              disabled={createCoupon.isPending || couponCode.trim().length < 3 || !couponAmount}
              onClick={async () => {
                try {
                  const days = Math.max(0, Number(couponDays) || 0)
                  await createCoupon.mutateAsync({
                    code: couponCode.trim(),
                    discount_type: couponType,
                    amount: couponAmount.trim(),
                    product_id:
                      couponProductId === 'all' ? undefined : Number(couponProductId) || undefined,
                    max_uses: Math.max(0, Number(couponMaxUses) || 0),
                    min_subtotal: couponMinSubtotal.trim() || undefined,
                    ends_at: days > 0 ? Date.now() + days * 24 * 3600 * 1000 : undefined,
                  })
                  setCouponCode('')
                  showSuccess('Coupon created')
                } catch (e) {
                  showError(getErrorMessage(e, 'Could not create coupon'))
                }
              }}
            >
              {createCoupon.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create coupon'}
            </Button>

            <div className="mt-5 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Your coupons
              </p>
              {(couponsQuery.data ?? []).length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">None yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
                  {(couponsQuery.data ?? []).map((c) => (
                    <li
                      key={c.coupon_id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium tracking-wide text-foreground">{c.code}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.discount_type === 'percent' ? `${c.amount}%` : c.amount} off
                          {c.product_title
                            ? ` · ${c.product_title}`
                            : c.product_id
                              ? ` · product ${c.product_id}`
                              : ' · store-wide'}
                          {' · '}
                          {c.used_count}
                          {c.max_uses > 0 ? `/${c.max_uses}` : ''} used
                          {c.ends_at
                            ? ` · ends ${new Date(c.ends_at).toLocaleDateString()}`
                            : ''}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 hover:text-rose-700"
                        disabled={deleteCoupon.isPending}
                        onClick={async () => {
                          try {
                            await deleteCoupon.mutateAsync(c.coupon_id)
                            showSuccess('Coupon deleted')
                          } catch (e) {
                            showError(getErrorMessage(e, 'Could not delete coupon'))
                          }
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <Card>
            <div className="mb-1 flex items-center gap-2">
              <Store className="h-4 w-4 text-sky-600" />
              <h4 className="text-sm font-semibold text-foreground">Store collection</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              Featured set on your public profile. Use Manage → Products → Pin for single
              storefront pins.
            </p>
            <input
              className="mt-3 h-10 w-full max-w-md rounded-xl border border-input bg-background px-3 text-sm"
              placeholder="Collection title"
              value={collectionTitle}
              onChange={(e) => setCollectionTitle(e.target.value)}
            />
            <input
              className="mt-2 h-10 w-full max-w-md rounded-xl border border-input bg-background px-3 text-sm font-mono text-xs"
              placeholder="Slug (optional — auto from title)"
              value={collectionSlug}
              onChange={(e) =>
                setCollectionSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]+/g, '-')
                    .replace(/-+/g, '-')
                    .replace(/^-|-$/g, '')
                )
              }
            />
            <textarea
              className="mt-2 min-h-[72px] w-full max-w-md rounded-xl border border-input bg-background px-3 py-2 text-sm"
              placeholder="Short description (optional)"
              value={collectionDescription}
              onChange={(e) => setCollectionDescription(e.target.value)}
              maxLength={500}
            />
            {activeProducts.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No active listings yet — publish a product first.
              </p>
            ) : (
              <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-border p-2">
                {activeProducts.map((p) => {
                  const checked = collectionSelectedIds.includes(p.product_id)
                  return (
                    <li key={p.product_id}>
                      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-muted/50">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded border-border"
                          checked={checked}
                          onChange={() => {
                            setCollectionSelectedIds((prev) =>
                              checked
                                ? prev.filter((id) => id !== p.product_id)
                                : [...prev, p.product_id]
                            )
                          }}
                        />
                        <span className="min-w-0">
                          <span className="font-medium text-foreground">{p.title}</span>
                          {p.product_type ? (
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {p.product_type}
                            </span>
                          ) : null}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              {collectionSelectedIds.length} selected
              {collectionSelectedIds.length > 24 ? ' (max 24)' : ''}
            </p>
            <Button
              className="mt-3 h-9 rounded-xl"
              disabled={
                upsertCollection.isPending ||
                !collectionTitle.trim() ||
                collectionSelectedIds.length === 0 ||
                collectionSelectedIds.length > 24
              }
              onClick={async () => {
                try {
                  await upsertCollection.mutateAsync({
                    title: collectionTitle.trim(),
                    slug: collectionSlug.trim() || undefined,
                    description: collectionDescription.trim() || undefined,
                    product_ids: collectionSelectedIds,
                  })
                  setCollectionTitle('')
                  setCollectionSlug('')
                  setCollectionDescription('')
                  setCollectionSelectedIds([])
                  showSuccess('Collection saved — visible on your profile')
                } catch (e) {
                  showError(getErrorMessage(e, 'Could not save collection'))
                }
              }}
            >
              {upsertCollection.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Save collection'
              )}
            </Button>

            <div className="mt-5 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Your collections
              </p>
              {(collectionsQuery.data ?? []).length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">None yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
                  {(collectionsQuery.data ?? []).map((col) => (
                    <li
                      key={col.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">{col.title}</p>
                        {col.description ? (
                          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                            {col.description}
                          </p>
                        ) : null}
                        <p className="text-xs text-muted-foreground">
                          {(col.product_ids ?? []).length} listing
                          {(col.product_ids ?? []).length === 1 ? '' : 's'}
                          {col.slug && myUsername ? (
                            <>
                              {' · '}
                              <Link
                                href={`/collection/${encodeURIComponent(myUsername)}/${encodeURIComponent(col.slug)}`}
                                className="text-sky-600 hover:underline dark:text-sky-400"
                              >
                                #{col.slug}
                              </Link>
                            </>
                          ) : col.slug ? (
                            <> · #{col.slug}</>
                          ) : null}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 hover:text-rose-700"
                        disabled={deleteCollection.isPending}
                        onClick={async () => {
                          try {
                            await deleteCollection.mutateAsync(col.id)
                            showSuccess('Collection deleted')
                          } catch (e) {
                            showError(getErrorMessage(e, 'Could not delete collection'))
                          }
                        }}
                      >
                        {deleteCollection.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        Delete
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <Card>
            <h4 className="text-sm font-semibold text-foreground">Credit history</h4>
            {(data.ledger ?? []).length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No movements yet.</p>
            ) : (
              <ul className="mt-3 max-h-80 overflow-y-auto divide-y divide-border rounded-xl border border-border">
                {data.ledger.map((row, i) => (
                  <li
                    key={`${row.create_time}-${i}`}
                    className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{row.note || row.reason}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {row.reason}
                        {row.ref_id ? ` · ${row.ref_type} ${row.ref_id}` : ''}
                        {' · '}
                        {new Date(row.create_time).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 font-semibold tabular-nums',
                        row.delta >= 0 ? 'text-emerald-600' : 'text-foreground'
                      )}
                    >
                      {row.delta >= 0 ? '+' : ''}
                      {row.delta}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Card>
            <div className="mb-1 flex items-center gap-2">
              <MousePointerClick className="h-4 w-4 text-violet-600" />
              <h4 className="text-sm font-semibold text-foreground">Outbound funnel</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              Pricing / website CTA clicks from listing pages. Run diagnose for copy and link tips.
            </p>
            <div className="mt-3 max-w-md space-y-2">
              <label className="text-xs font-medium text-foreground">Listing</label>
              <Select
                value={funnelProductId}
                onValueChange={(v) => {
                  setFunnelProductId(v)
                  setDiagnoseTips([])
                  setDiagnoseScore(null)
                }}
              >
                <SelectTrigger className="h-10 rounded-xl">
                  <SelectValue placeholder="Select a listing" />
                </SelectTrigger>
                <SelectContent>
                  {activeProducts.map((p) => (
                    <SelectItem key={p.product_id} value={String(p.product_id)}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {funnelPid > 0 ? (
              <>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: 'Total', value: clickStats.data?.total_clicks ?? 0 },
                    { label: 'Pricing', value: clickStats.data?.pricing_clicks ?? 0 },
                    { label: 'Website', value: clickStats.data?.website_clicks ?? 0 },
                    { label: 'Other', value: clickStats.data?.other_clicks ?? 0 },
                  ].map((cell) => (
                    <div
                      key={cell.label}
                      className="rounded-xl border border-border bg-muted/20 px-3 py-2.5"
                    >
                      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                        {cell.label}
                      </p>
                      <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                        {clickStats.isLoading ? '—' : cell.value}
                      </p>
                    </div>
                  ))}
                </div>
                {clickStats.isError ? (
                  <p className="mt-2 text-xs text-rose-600">
                    {getErrorMessage(clickStats.error, 'Could not load click stats')}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 rounded-xl"
                    disabled={diagnose.isPending || funnelPid <= 0}
                    onClick={async () => {
                      try {
                        const res = await diagnose.mutateAsync(funnelPid)
                        setDiagnoseScore(typeof res.score === 'number' ? res.score : null)
                        setDiagnoseTips(res.tips ?? [])
                        showSuccess(
                          `Promote score ${res.score ?? '—'} · ${res.total_clicks ?? 0} outbound clicks`
                        )
                      } catch (e) {
                        showError(getErrorMessage(e, 'Promote diagnose failed'))
                      }
                    }}
                  >
                    {diagnose.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Run promote diagnose
                  </Button>
                  {diagnoseScore != null ? (
                    <Badge variant="secondary" className="tabular-nums">
                      Score {diagnoseScore}
                    </Badge>
                  ) : null}
                </div>
                {diagnoseTips.length > 0 ? (
                  <ul className="mt-3 space-y-1.5 rounded-xl border border-border bg-muted/20 px-3 py-2.5 text-sm text-muted-foreground">
                    {diagnoseTips.map((tip) => (
                      <li key={tip} className="flex gap-2">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-500" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Pick a listing to see CTA click counts.
              </p>
            )}
          </Card>

          <Card>
            <div className="mb-1 flex items-center gap-2">
              <Share2 className="h-4 w-4 text-violet-600" />
              <h4 className="text-sm font-semibold text-foreground">Campaign share link</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              Share with <code className="rounded bg-muted px-1">?ref=</code> for attributed clicks
              and orders (analytics only — no affiliate payout). See{' '}
              <Link href="/docs/referral" className="text-sky-600 underline dark:text-sky-400">
                Referral
              </Link>
              . Open any listing → Share for cards & X / Telegram.
            </p>
            {referral.data?.share_path ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <code className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs">
                  {referral.data.share_path}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-xl"
                  onClick={() => {
                    const origin = typeof window !== 'undefined' ? window.location.origin : ''
                    void navigator.clipboard.writeText(`${origin}${referral.data?.share_path}`)
                    showSuccess('Campaign link copied')
                  }}
                >
                  Copy
                </Button>
              </div>
            ) : null}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Clicks</p>
                <p className="text-lg font-semibold tabular-nums">
                  {referral.data?.total_clicks ?? 0}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Orders</p>
                <p className="text-lg font-semibold tabular-nums">
                  {referral.data?.total_orders ?? 0}
                </p>
              </div>
            </div>
            {(referral.data?.refs ?? []).length > 0 ? (
              <ul className="mt-4 divide-y divide-border rounded-xl border border-border text-sm">
                {referral.data!.refs.map((row) => (
                  <li
                    key={row.ref_code}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
                  >
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{row.ref_code}</code>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {row.outbound_clicks} clicks · {row.attributed_orders} orders
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>

          <Card>
            <div className="mb-1 flex items-center gap-2">
              <Radio className="h-4 w-4 text-violet-600" />
              <h4 className="text-sm font-semibold text-foreground">Channel broadcast</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              When a listing goes <span className="font-medium text-foreground">active</span>,
              Deshop pushes to your Telegram / Discord / alert webhook — if product alerts are on.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 h-9 rounded-xl"
              onClick={() => {
                void router.replace({
                  pathname: router.pathname,
                  query: { ...router.query, tab: 'notifications' },
                })
              }}
            >
              Open Notifications
            </Button>
          </Card>
        </div>
      )}
    </div>
  )
}

export default ManagePromote
