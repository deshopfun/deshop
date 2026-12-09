import { useRouter } from 'next/router'
import { useMemo } from 'react'
import { CartLineType, useCartPresistStore } from '@/lib'
import { goProtected } from '@/utils/authRoute'
import DisplayMoney from '@/components/Currency/DisplayMoney'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import {
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  User,
  AlertCircle,
  Compass,
  PackageOpen,
} from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { calcLineAmounts, sumLineAmounts } from '@/utils/pricing'
import { variantAllowsOversell, variantMaxQuantity } from '@/utils/productForm'
import RemoteImage from '@/components/Image/RemoteImage'
import { CartSkuInfo } from '@/utils/types'
import { useShallow } from 'zustand/react/shallow'
import { useCartSkus } from '@/hooks/queries/useCartSkus'
import Link from 'next/link'
import OrderFlowStepper from '@/components/Order/OrderFlowStepper'

interface MergedLine extends CartLineType {
  sku?: CartSkuInfo
  isUnavailable: boolean
  exceedsStock: boolean
}

interface MergedGroup {
  uuid: string
  username: string
  avatarUrl: string
  currency: string
  lines: MergedLine[]
}

const Cart = () => {
  const router = useRouter()

  const { cart, updateQuantity, removeFromCart, resetCart } = useCartPresistStore(
    useShallow((state) => ({
      cart: state.cart,
      updateQuantity: state.updateQuantity,
      removeFromCart: state.removeFromCart,
      resetCart: state.resetCart,
    }))
  )

  const skuItems = useMemo(
    () =>
      cart.flatMap((c) =>
        c.variant.map((v) => ({ product_id: v.productId, option: v.option }))
      ),
    [cart]
  )
  const skuQuery = useCartSkus(skuItems, skuItems.length > 0)
  const loading = skuItems.length > 0 && skuQuery.isLoading
  const error = skuQuery.isError

  const mergedGroups: MergedGroup[] = useMemo(() => {
    const skuMap = skuQuery.data ?? {}
    return cart.map((c) => {
      const lines: MergedLine[] = c.variant.map((v) => {
        const sku = skuMap[`${v.productId}|${v.option}`]
        const isUnavailable = !sku || sku.product_status !== 'active'
        const exceedsStock =
          !!sku &&
          v.quantity > sku.inventory_quantity &&
          !variantAllowsOversell(sku.inventory_policy)
        return { ...v, sku, isUnavailable, exceedsStock }
      })
      const firstSku = lines.find((l) => l.sku)?.sku
      return {
        uuid: c.uuid,
        username: firstSku?.username ?? '',
        avatarUrl: firstSku?.user_avatar_url ?? '',
        currency: firstSku?.currency ?? '',
        lines,
      }
    })
  }, [cart, skuQuery.data])

  const itemCount = useMemo(
    () => cart.reduce((n, g) => n + g.variant.reduce((m, v) => m + v.quantity, 0), 0),
    [cart]
  )

  const countGroupTotal = (group: MergedGroup) => {
    return sumLineAmounts(
      group.lines
        .filter((line) => line.sku && !line.isUnavailable)
        .map((line) => ({
          price: line.sku!.price,
          tax: line.sku!.tax,
          tip: line.sku!.tip,
          discounts: line.sku!.discounts,
          taxable: line.sku!.taxable,
          quantity: line.quantity,
        }))
    ).total
  }

  const hasIssues = (group: MergedGroup) =>
    group.lines.some((l) => l.isUnavailable || l.exceedsStock)

  const handleQuantityChange = (uuid: string, line: MergedLine, raw: string) => {
    const digits = raw.replace(/\D/g, '')
    if (digits === '') return
    const num = Number(digits)
    const max = variantMaxQuantity(line.sku)
    updateQuantity(uuid, line.productId, line.option, Math.min(max, num))
  }

  const handleQuantityBlur = (uuid: string, line: MergedLine) => {
    const max = variantMaxQuantity(line.sku)
    if (!line.quantity || line.quantity < 1) {
      updateQuantity(uuid, line.productId, line.option, 1)
    } else if (line.quantity > max) {
      updateQuantity(uuid, line.productId, line.option, max)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 py-2 sm:py-4">
        <div className="h-24 animate-pulse rounded-2xl border border-border bg-muted" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted lg:col-span-8" />
          <div className="h-48 animate-pulse rounded-2xl border border-border bg-muted lg:col-span-4" />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl py-2 sm:py-4">
      <div className="relative mb-6 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:mb-8 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <ShoppingCart className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Shopping cart
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {cart.length === 0
                  ? 'Your cart is empty'
                  : `${itemCount} item${itemCount === 1 ? '' : 's'} · ${mergedGroups.length} seller${mergedGroups.length === 1 ? '' : 's'}`}
              </p>
            </div>
          </div>
          {cart.length > 0 && (
            <Button
              variant="outline"
              className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={resetCart}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Clear cart
            </Button>
          )}
        </div>
      </div>

      {cart.length > 0 && <OrderFlowStepper current="cart" />}

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Failed to load the latest cart data.
          <button className="ml-1 underline" onClick={() => void skuQuery.refetch()}>
            Retry
          </button>
        </div>
      )}

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-5 lg:col-span-8">
            {mergedGroups.map((group) => (
              <Card key={group.uuid} className="overflow-hidden rounded-2xl border-border bg-card">
                <CardHeader className="border-b border-border bg-muted/30 pb-4">
                  <button
                    type="button"
                    className="flex items-center gap-3 text-left transition-opacity hover:opacity-80"
                    onClick={() => void router.push(`/profile/${group.username}`)}
                  >
                    <Avatar className="h-9 w-9 border border-border">
                      <AvatarImage src={GetAbosolutePathByRelative(group.avatarUrl, 'avatar')} />
                      <AvatarFallback className="bg-sky-500/15 text-sky-600">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-foreground">
                        {group.username || 'Unknown seller'}
                      </p>
                      <p className="text-xs text-muted-foreground">Seller</p>
                    </div>
                  </button>
                </CardHeader>

                <CardContent className="space-y-5 pt-5">
                  {group.lines.map((line) => (
                    <div
                      key={`${line.productId}-${line.option}`}
                      className="flex flex-col gap-4 sm:flex-row sm:gap-5"
                    >
                      <RemoteImage
                        src={
                          GetAbosolutePathByRelative(line.sku?.image) ??
                          GetAbosolutePathByRelative(line.snapshotImage)
                        }
                        alt={line.sku?.title ?? line.snapshotTitle ?? 'Product'}
                        width={96}
                        height={96}
                        className={cn(
                          'h-24 w-24 shrink-0 rounded-xl border border-border object-cover',
                          line.isUnavailable && 'opacity-40 grayscale'
                        )}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-2">
                          <button
                            type="button"
                            className={cn(
                              'text-left hover:underline',
                              line.isUnavailable &&
                                'pointer-events-none text-muted-foreground'
                            )}
                            onClick={() =>
                              line.sku && void router.push(`/products/${line.sku.slug}`)
                            }
                          >
                            <p className="text-base font-semibold leading-tight text-foreground">
                              {line.sku?.title ?? line.snapshotTitle ?? 'Unknown product'}
                            </p>
                          </button>
                          {line.sku && !line.isUnavailable && (() => {
                            const lineTotal = calcLineAmounts({
                              price: line.sku!.price,
                              tax: line.sku!.tax,
                              tip: line.sku!.tip,
                              discounts: line.sku!.discounts,
                              taxable: line.sku!.taxable,
                              quantity: line.quantity,
                            }).total
                            return (
                              <div className="shrink-0 text-right">
                                <p className="text-base font-bold text-foreground">
                                  <DisplayMoney
                                    amount={lineTotal.toString()}
                                    fromCurrency={line.sku!.currency}
                                  />
                                </p>
                                {line.quantity > 1 ? (
                                  <p className="text-[11px] text-muted-foreground">
                                    <DisplayMoney
                                      amount={line.sku!.price}
                                      fromCurrency={line.sku!.currency}
                                    />{' '}
                                    each
                                  </p>
                                ) : null}
                              </div>
                            )
                          })()}
                        </div>

                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {line.option.split(',').map((opt, i) => (
                            <Badge key={i} variant="secondary" className="border-border">
                              {opt.trim()}
                            </Badge>
                          ))}
                          {line.sku && !line.isUnavailable ? (
                            <Badge variant="secondary" className="border-border">
                              Digital
                            </Badge>
                          ) : null}
                        </div>

                        {line.isUnavailable && (
                          <p className="mt-1.5 text-xs font-medium text-destructive">
                            This item is no longer available.
                          </p>
                        )}
                        {!line.isUnavailable && line.exceedsStock && (
                          <p className="mt-1.5 text-xs font-medium text-destructive">
                            Only {line.sku?.inventory_quantity} left in stock. Please adjust the
                            quantity.
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 rounded-xl"
                              disabled={line.isUnavailable || line.quantity <= 1}
                              onClick={() =>
                                updateQuantity(
                                  group.uuid,
                                  line.productId,
                                  line.option,
                                  Math.max(1, line.quantity - 1)
                                )
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </Button>

                            <Input
                              className="h-9 w-14 rounded-xl text-center"
                              inputMode="numeric"
                              disabled={line.isUnavailable}
                              value={line.quantity}
                              onChange={(e) =>
                                handleQuantityChange(group.uuid, line, e.target.value)
                              }
                              onBlur={() => handleQuantityBlur(group.uuid, line)}
                            />

                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 rounded-xl"
                              disabled={
                                line.isUnavailable ||
                                (!!line.sku && line.quantity >= variantMaxQuantity(line.sku))
                              }
                              onClick={() =>
                                updateQuantity(
                                  group.uuid,
                                  line.productId,
                                  line.option,
                                  Math.min(variantMaxQuantity(line.sku), line.quantity + 1)
                                )
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() =>
                              removeFromCart(group.uuid, line.productId, line.option)
                            }
                          >
                            <Trash2 className="mr-1.5 h-4 w-4" />
                            Remove
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <Separator />

                  <div className="flex justify-end">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Subtotal</p>
                      <p className="text-xl font-bold text-sky-600">
                        <DisplayMoney
                          amount={countGroupTotal(group).toString()}
                          fromCurrency={group.currency}
                        />
                      </p>
                    </div>
                  </div>

                  <Button
                    size="lg"
                    className="h-12 w-full rounded-xl bg-sky-500 text-base font-semibold text-white hover:bg-sky-600"
                    disabled={hasIssues(group)}
                    onClick={() => {
                      // Guests land on checkout URL; Index shows AuthRequiredGate.
                      goProtected(router, `/checkout/${group.uuid}`)
                    }}
                  >
                    {hasIssues(group)
                      ? 'Resolve issues above to continue'
                      : 'Continue to checkout'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-4">
            <Card className="sticky top-20 rounded-2xl border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Order summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mergedGroups.map((group) => (
                  <div key={group.uuid} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{group.username || 'Seller'}</span>
                    <span className="font-semibold text-foreground">
                      <DisplayMoney
                        amount={countGroupTotal(group).toString()}
                        fromCurrency={group.currency}
                      />
                    </span>
                  </div>
                ))}
                <Separator />
                <p className="text-center text-xs leading-relaxed text-muted-foreground">
                  Totals include tax, service fee, and discount when set. Each seller is checked out
                  separately.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">Your cart is empty</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Add products while you shop — they&apos;ll be ready for checkout later.
          </p>
          <Button asChild className="mt-5 rounded-xl bg-sky-500 hover:bg-sky-600">
            <Link href="/explore">
              <Compass className="mr-2 h-4 w-4" />
              Explore products
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}

export default Cart
