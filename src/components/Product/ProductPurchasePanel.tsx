import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ProductOptionType, ProductVariantType } from '@/utils/types'
import { splitOptionValues, variantAllowsOversell, variantMaxQuantity } from '@/utils/productForm'
import { useOwnerEdit } from './OwnerEditContext'
import { Layers, Minus, PackageX, Plus, ShoppingCart, Zap } from 'lucide-react'

type Props = {
  options?: ProductOptionType[]
  optionOneValue: string
  optionTwoValue: string
  optionThreeValue: string
  setOptionOneValue: (v: string) => void
  setOptionTwoValue: (v: string) => void
  setOptionThreeValue: (v: string) => void
  productStatus?: string
  isSelectOption: boolean
  canBuy: boolean
  variantReady: boolean
  isOwner?: boolean
  quantity: number
  setQuantity: React.Dispatch<React.SetStateAction<number>>
  currentProductVariant?: ProductVariantType
  onAddToCart: () => void
  onBuyNow: () => void
  onEditVariants?: () => void
}

export default function ProductPurchasePanel({
  options,
  optionOneValue,
  optionTwoValue,
  optionThreeValue,
  setOptionOneValue,
  setOptionTwoValue,
  setOptionThreeValue,
  productStatus,
  isSelectOption,
  canBuy,
  variantReady,
  isOwner,
  quantity,
  setQuantity,
  currentProductVariant,
  onAddToCart,
  onBuyNow,
  onEditVariants,
}: Props) {
  const { openEdit } = useOwnerEdit()
  const maxQty = variantMaxQuantity(currentProductVariant)
  const handleEditVariants = onEditVariants ?? (() => openEdit('variants'))
  const stock = Number(currentProductVariant?.inventory_quantity ?? 0)

  return (
    <div className="flex flex-col gap-6">
      {(options?.length ?? 0) > 0 ? (
        <div className="flex flex-col gap-5">
          {isOwner ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleEditVariants}
                className="text-xs font-medium text-sky-500 hover:underline"
              >
                Edit variants
              </button>
            </div>
          ) : null}

          {options?.map((item, index) => (
            <div key={`${item.name}-${index}`} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-foreground">{item.name}</h3>
              <div className="flex flex-wrap gap-2">
                {splitOptionValues(item.value).map((val, vi) => {
                  const isSelected =
                    (index === 0 && val === optionOneValue) ||
                    (index === 1 && val === optionTwoValue) ||
                    (index === 2 && val === optionThreeValue)
                  return (
                    <button
                      key={`${val}-${vi}`}
                      type="button"
                      onClick={() => {
                        if (index === 0) setOptionOneValue(val)
                        else if (index === 1) setOptionTwoValue(val)
                        else setOptionThreeValue(val)
                      }}
                      className={cn(
                        'rounded-xl border px-4 py-2 text-sm font-medium transition-all duration-150',
                        isSelected
                          ? 'border-sky-500 bg-sky-500 text-white shadow-sm shadow-sky-500/20'
                          : 'border-border text-foreground hover:border-sky-500/40 hover:bg-sky-500/10'
                      )}
                    >
                      {val}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {productStatus === 'active' && isSelectOption ? (
        canBuy ? (
          <div className="flex flex-col gap-4 border-t border-border pt-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-foreground">Quantity</span>
                <span className="text-xs text-muted-foreground">
                  {variantAllowsOversell(currentProductVariant?.inventory_policy) && stock <= 0
                    ? 'Overselling allowed'
                    : `${stock.toLocaleString()} in stock`}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center overflow-hidden rounded-xl border border-border bg-card">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center hover:bg-muted disabled:opacity-40"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={quantity > 0 ? quantity : ''}
                    className="h-10 w-16 border-x border-border bg-transparent text-center text-sm font-semibold outline-none"
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, '')
                      if (raw === '') {
                        setQuantity(0)
                        return
                      }
                      setQuantity(Math.min(maxQty, Number(raw)))
                    }}
                    onBlur={() => {
                      setQuantity((q) => {
                        if (!q || q < 1) return 1
                        return Math.min(maxQty, q)
                      })
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center hover:bg-muted disabled:opacity-40"
                    disabled={quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                {maxQty > 1 ? (
                  <button
                    type="button"
                    className="text-xs font-medium text-sky-500 hover:underline"
                    onClick={() => setQuantity(maxQty)}
                  >
                    Use max
                  </button>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button
                className="h-12 gap-2 rounded-xl bg-sky-500 text-base font-semibold text-white shadow-md shadow-sky-500/25 transition hover:bg-sky-600 hover:shadow-lg hover:shadow-sky-500/30"
                onClick={onBuyNow}
              >
                <Zap className="h-4 w-4" /> Buy now
              </Button>
              <Button
                variant="outline"
                className="h-12 gap-2 rounded-xl border-sky-500/30 bg-sky-500/5 font-semibold text-sky-700 hover:border-sky-500/50 hover:bg-sky-500/10 dark:text-sky-300"
                onClick={onAddToCart}
              >
                <ShoppingCart className="h-4 w-4" /> Add to cart
              </Button>
            </div>
            <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
              Crypto checkout · Digital delivery · Pay the seller directly
            </p>
          </div>
        ) : !variantReady ? (
          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Layers className="h-4 w-4" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {isOwner ? 'Variant not set up' : 'Unavailable'}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isOwner
                    ? 'Add price and inventory for this option to enable checkout.'
                    : 'This option is not available for purchase yet.'}
                </p>
              </div>
            </div>
            {isOwner ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 w-fit rounded-lg"
                onClick={handleEditVariants}
              >
                Set up variant
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="flex items-start gap-3 border-t border-border pt-5">
            <PackageX className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">Sold out</p>
              <p className="text-xs text-muted-foreground">This option is currently out of stock.</p>
            </div>
          </div>
        )
      ) : null}

      {!isSelectOption && (options?.length ?? 0) > 0 ? (
        <p className="text-sm text-muted-foreground">Select options to see price and buy.</p>
      ) : null}
    </div>
  )
}
