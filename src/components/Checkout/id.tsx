import { CartLineType, useCartPresistStore, useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useFiatDisplay } from '@/hooks/useDisplayCurrency'
import { AlertCircle, AlertTriangle, Loader2, Package, ShoppingBag, ShieldCheck, ArrowLeft } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import { calcLineAmounts, SERVICE_FEE_LABEL, sumLineAmounts } from '@/utils/pricing'
import { variantAllowsOversell } from '@/utils/productForm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { CartSkuInfo } from '@/utils/types'
import { cn } from '@/lib/utils'
import { fetchCartSkus } from '@/hooks/queries/useCartSkus'
import { useCreateOrder } from '@/hooks/queries/useOrder'
import { usePreviewCoupon } from '@/hooks/queries/usePromote'
import { getSiteOrigin } from '@/utils/seo'
import OrderFlowStepper from '@/components/Order/OrderFlowStepper'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import Decimal from 'decimal.js'

interface MergedLine extends CartLineType {
  sku?: CartSkuInfo
  isUnavailable: boolean
  exceedsStock: boolean
}

const CheckoutDetails = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''

  const [lines, setLines] = useState<MergedLine[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [sweepEnabled, setSweepEnabled] = useState<boolean | null>(null)
  const [sweepMessage, setSweepMessage] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string
    discount: string
  } | null>(null)
  const [couponHint, setCouponHint] = useState('')
  const createOrder = useCreateOrder()
  const previewCoupon = usePreviewCoupon()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore((s) => s)
  const { getIsLogin } = useUserPresistStore((s) => s)
  const { getCart, setCart } = useCartPresistStore((s) => s)

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const fetchAndMerge = async (): Promise<MergedLine[]> => {
    const cart = getCart()
    const group = cart.find((c) => c.uuid === id)
    if (!group || group.variant.length === 0) return []

    const items = group.variant.map((v) => ({ product_id: v.productId, option: v.option }))
    const map = await fetchCartSkus(items)

    return group.variant.map((v) => {
      const sku = map[`${v.productId}|${v.option}`]
      const isUnavailable = !sku || sku.product_status !== 'active'
      const exceedsStock =
        !!sku &&
        v.quantity > sku.inventory_quantity &&
        !variantAllowsOversell(sku.inventory_policy)
      return { ...v, sku, isUnavailable, exceedsStock }
    })
  }

  useEffect(() => {
    if (!router.isReady || !id) return
    setLoading(true)
    setError(false)
    void fetchAndMerge()
      .then(setLines)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, id])

  const currency = lines.find((l) => l.sku)?.sku?.currency ?? ''
  const money = useFiatDisplay({ fromCurrencies: [currency] })
  const fmt = (val: string | number) => money.format(val, currency)

  const amounts = sumLineAmounts(
    lines
      .filter((l) => l.sku && !l.isUnavailable)
      .map((l) => ({
        price: l.sku!.price,
        tax: l.sku!.tax,
        tip: l.sku!.tip,
        discounts: l.sku!.discounts,
        taxable: l.sku!.taxable,
        quantity: l.quantity,
      }))
  )
  const { subtotal: subTotal, tax, tip, discount, total } = amounts
  const couponExtra = appliedCoupon ? new Decimal(appliedCoupon.discount || 0) : new Decimal(0)
  const displayDiscount = discount.plus(couponExtra)
  const displayTotal = Decimal.max(total.minus(couponExtra), 0)

  const hasBlockingIssues = lines.some((l) => l.isUnavailable || l.exceedsStock)
  // Digital-only marketplace — treat all checkouts as virtual.
  const isVirtualOrder = true
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0)

  useEffect(() => {
    let cancelled = false
    const loadSweep = async () => {
      try {
        const response: any = await axios.get(Http.sweep_status)
        if (cancelled) return
        if (response.result && response.data) {
          setSweepEnabled(Boolean(response.data.enabled))
          setSweepMessage(String(response.data.message || ''))
        } else {
          setSweepEnabled(false)
          setSweepMessage(
            response.message ||
              'Blockchain payment monitoring is unavailable. Checkout is blocked until monitoring can be confirmed.'
          )
        }
      } catch {
        if (cancelled) return
        setSweepEnabled(false)
        setSweepMessage('Could not verify blockchain payment monitoring status.')
      }
    }
    void loadSweep()
    return () => {
      cancelled = true
    }
  }, [])

  const onClickPayNow = async () => {
    if (!getIsLogin?.()) return showError('Please sign in to continue')
    if (lines.length === 0) return showError('Cart is empty')
    if (sweepEnabled === false) {
      return showError(
        sweepMessage ||
          'Blockchain payment monitoring is not enabled. Incoming payments cannot be detected, so checkout is blocked.'
      )
    }

    try {
      const fresh = await fetchAndMerge()
      setLines(fresh)
      if (fresh.some((l) => l.isUnavailable || l.exceedsStock)) {
        showError('Some items changed. Please review your order before paying.')
        return
      }

      const items = fresh.map((l) => ({
        product_id: l.productId,
        slug: l.sku!.slug,
        option: l.option,
        quantity: l.quantity,
      }))

      const referral =
        typeof window !== 'undefined'
          ? (() => {
              try {
                return sessionStorage.getItem('deshop_ref') || undefined
              } catch {
                return undefined
              }
            })()
          : undefined
      const data = await createOrder.mutateAsync({
        seller_uuid: id,
        items,
        landing_site: getSiteOrigin(),
        referral_code: referral,
        coupon_code: appliedCoupon?.code || couponInput.trim() || undefined,
      })
      setCart(getCart().filter((c) => c.uuid !== id))
      void router.push(`/payment/${data.order_id}`)
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  // ---------- Loading ----------
  if (loading) {
    return (
      <div className="container mx-auto max-w-2xl py-10 px-4">
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-muted rounded-lg" />
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="h-20 w-20 bg-muted rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-muted rounded" />
                  <div className="h-3 w-1/2 bg-muted rounded" />
                  <div className="h-3 w-1/3 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-32 bg-muted rounded-2xl" />
          <div className="h-12 bg-muted rounded-xl" />
        </div>
      </div>
    )
  }

  // ---------- Empty / Error ----------
  if (error || lines.length === 0) {
    return (
      <div className="container mx-auto max-w-md py-24 px-4 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="h-9 w-9 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight">No order found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This checkout session is empty or has expired.
        </p>
        <Button
          variant="outline"
          className="mt-8 gap-2"
          onClick={() => (void router.push('/cart'))}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto max-w-2xl py-8 px-4">
        <button
          onClick={() => (void router.push('/cart'))}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to cart
        </button>

        <div className="relative mb-6 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
          <div className="relative flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Checkout
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {itemCount} item{itemCount > 1 ? 's' : ''} · Review your order before payment
              </p>
            </div>
          </div>
        </div>

        <OrderFlowStepper current="checkout" />

        {hasBlockingIssues && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">Some items need attention</p>
              <p className="mt-0.5 text-destructive/90">
                Please{' '}
                <Link href="/cart" className="underline underline-offset-2 font-medium">
                  update your cart
                </Link>{' '}
                before continuing.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-6">
          <Card className="overflow-hidden rounded-2xl border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Package className="h-4 w-4 text-muted-foreground" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="divide-y divide-border/60">
                {lines.map((line) => {
                  const lineTotal =
                    line.sku && !line.isUnavailable
                      ? calcLineAmounts({
                          price: line.sku.price,
                          tax: line.sku.tax,
                          tip: line.sku.tip,
                          discounts: line.sku.discounts,
                          taxable: line.sku.taxable,
                          quantity: line.quantity,
                        }).total.toString()
                      : null

                  return (
                    <div
                      key={`${line.productId}-${line.option}`}
                      className={cn(
                        'flex gap-4 py-4 first:pt-0 last:pb-0',
                        (line.isUnavailable || line.exceedsStock) && 'opacity-75'
                      )}
                    >
                      <div className="relative shrink-0">
                        <RemoteImage
                          src={
                            GetAbosolutePathByRelative(line.sku?.image) ??
                            GetAbosolutePathByRelative(line.snapshotImage) ??
                            '/placeholder.png'
                          }
                          alt={line.sku?.title ?? line.snapshotTitle ?? 'Product'}
                          width={80}
                          height={80}
                          className="h-20 w-20 rounded-xl border object-cover bg-muted"
                        />
                        {line.isUnavailable && (
                          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40">
                            <span className="text-[10px] font-semibold text-white">
                              Unavailable
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium leading-snug line-clamp-2">
                          {line.sku?.title ?? line.snapshotTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{line.option}</p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Qty {line.quantity}
                            {line.sku && !line.isUnavailable && <> · {fmt(line.sku.price)} each</>}
                          </span>

                          {line.isUnavailable && (
                            <Badge variant="destructive" className="h-5 text-[10px] px-1.5">
                              No longer available
                            </Badge>
                          )}
                          {!line.isUnavailable && line.exceedsStock && (
                            <Badge variant="destructive" className="h-5 text-[10px] px-1.5">
                              Only {line.sku?.inventory_quantity} left
                            </Badge>
                          )}
                          {!line.isUnavailable && (
                            <Badge variant="secondary" className="h-5 text-[10px] px-1.5">
                              Digital
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        {lineTotal ? (
                          <p className="text-sm font-semibold tabular-nums">{fmt(lineTotal)}</p>
                        ) : (
                          <p className="text-sm text-muted-foreground">—</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{fmt(subTotal.toString())}</span>
              </div>

              {tax.gt(0) && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="tabular-nums">{fmt(tax.toString())}</span>
                </div>
              )}

              {tip.gt(0) && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{SERVICE_FEE_LABEL}</span>
                  <span className="tabular-nums">{fmt(tip.toString())}</span>
                </div>
              )}

              {displayDiscount.gt(0) && (
                <div className="flex justify-between text-sm text-emerald-600">
                  <span>
                    Discount
                    {appliedCoupon?.code ? ` · ${appliedCoupon.code}` : ''}
                  </span>
                  <span className="tabular-nums">−{fmt(displayDiscount.toString())}</span>
                </div>
              )}

              <Separator className="my-1" />

              <div className="flex justify-between items-baseline">
                <span className="font-semibold">Total</span>
                <span className="text-xl font-bold tracking-tight tabular-nums text-sky-600">
                  {fmt(displayTotal.toString())}
                </span>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="text-xs font-medium text-foreground">Coupon code</p>
                <div className="mt-2 flex gap-2">
                  <input
                    className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-sm uppercase tracking-wide"
                    placeholder="SAVE10"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase())
                      setCouponHint('')
                      if (appliedCoupon) setAppliedCoupon(null)
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 shrink-0 rounded-lg"
                    disabled={previewCoupon.isPending || !couponInput.trim()}
                    onClick={async () => {
                      try {
                        const productIds = [
                          ...new Set(
                            lines
                              .filter((l) => l.sku && !l.isUnavailable)
                              .map((l) => l.productId)
                          ),
                        ].join(',')
                        const res = await previewCoupon.mutateAsync({
                          seller_uuid: id,
                          code: couponInput.trim(),
                          subtotal: subTotal.toString(),
                          product_ids: productIds,
                        })
                        if (!res.valid) {
                          setAppliedCoupon(null)
                          setCouponHint(res.message || 'Invalid coupon')
                          return
                        }
                        setAppliedCoupon({
                          code: res.code,
                          discount: res.discount_applied || '0',
                        })
                        setCouponHint(res.message || 'Coupon applied')
                      } catch (e) {
                        setAppliedCoupon(null)
                        setCouponHint(getErrorMessage(e, 'Could not validate coupon'))
                      }
                    }}
                  >
                    {previewCoupon.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Apply'
                    )}
                  </Button>
                </div>
                {couponHint ? (
                  <p
                    className={cn(
                      'mt-2 text-xs',
                      appliedCoupon ? 'text-emerald-600' : 'text-muted-foreground'
                    )}
                  >
                    {couponHint}
                  </p>
                ) : null}
              </div>

              {isVirtualOrder && (
                <p className="text-xs text-muted-foreground pt-1">
                  This is a digital order — no shipping required.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="space-y-3">
            {sweepEnabled === false && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Payment monitoring unavailable</AlertTitle>
                <AlertDescription className="space-y-2">
                  <p>
                    {sweepMessage ||
                      'Block scanning is not enabled. Incoming on-chain payments cannot be detected, so checkout is blocked until monitoring is on.'}
                  </p>
                  <p className="text-xs">
                    Ask the seller to confirm their wallets are monitored, try again later, or open{' '}
                    <Link href="/support" className="underline underline-offset-2">
                      Support
                    </Link>
                    . Lightning checkout also needs monitoring for other chains on the seller’s store.
                  </p>
                </AlertDescription>
              </Alert>
            )}
            <Button
              size="lg"
              className="h-12 w-full rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-base shadow-md shadow-sky-500/20 transition-all"
              onClick={onClickPayNow}
              disabled={createOrder.isPending || hasBlockingIssues || sweepEnabled === false}
            >
              {createOrder.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing…
                </>
              ) : (
                <>Pay {fmt(total.toString())}</>
              )}
            </Button>

            {hasBlockingIssues ? (
              <p className="text-center text-xs text-destructive">
                Resolve stock issues before you can pay
              </p>
            ) : (
              <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" />
                Secure payment · Your information is protected
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutDetails
