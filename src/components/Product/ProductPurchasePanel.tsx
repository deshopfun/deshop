import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ProductOptionType, ProductVariantType } from '@/utils/types'
import { Minus, PackageX, Plus, ShoppingCart, Zap } from 'lucide-react'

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
  quantity: number
  setQuantity: React.Dispatch<React.SetStateAction<number>>
  currentProductVariant?: ProductVariantType
  onAddToCart: () => void
  onBuyNow: () => void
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
  quantity,
  setQuantity,
  currentProductVariant,
  onAddToCart,
  onBuyNow,
}: Props) {
  return (
    <>
      {options?.map((item, index) => (
        <div key={index} className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-foreground">{item.name}</h3>
            <span className="text-xs text-muted-foreground">
              {index === 0
                ? optionOneValue
                : index === 1
                  ? optionTwoValue
                  : optionThreeValue || 'Select'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {item.value.split(',').map((val, vi) => {
              const isSelected =
                (index === 0 && val === optionOneValue) ||
                (index === 1 && val === optionTwoValue) ||
                (index === 2 && val === optionThreeValue)
              return (
                <button
                  key={vi}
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

      {productStatus === 'active' &&
        isSelectOption &&
        (canBuy ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-foreground">Quantity</span>
              <div className="flex items-center overflow-hidden rounded-xl border border-border bg-card">
                <button
                  type="button"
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
                  className="h-10 w-12 border-x border-border bg-transparent text-center text-sm font-semibold outline-none"
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, '')
                    if (raw === '') {
                      setQuantity(0)
                      return
                    }
                    setQuantity(
                      Math.min(currentProductVariant!.inventory_quantity, Number(raw))
                    )
                  }}
                  onBlur={() => {
                    setQuantity((q) => {
                      if (!q || q < 1) return 1
                      return Math.min(currentProductVariant!.inventory_quantity, q)
                    })
                  }}
                />
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center hover:bg-muted disabled:opacity-40"
                  disabled={quantity >= currentProductVariant!.inventory_quantity}
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(currentProductVariant!.inventory_quantity, q + 1)
                    )
                  }
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                className="text-xs font-medium text-sky-500 hover:underline"
                onClick={() => setQuantity(1)}
              >
                Min
              </button>
              <button
                type="button"
                className="text-xs font-medium text-sky-500 hover:underline"
                onClick={() => setQuantity(currentProductVariant!.inventory_quantity)}
              >
                Max ({currentProductVariant!.inventory_quantity})
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Button
                className="h-12 gap-2 rounded-xl bg-sky-500 font-semibold text-white shadow-sm shadow-sky-500/20 hover:bg-sky-600"
                onClick={onAddToCart}
              >
                <ShoppingCart className="h-4 w-4" /> Add to cart
              </Button>
              <Button
                className="h-12 gap-2 rounded-xl bg-foreground font-semibold text-background hover:opacity-90"
                onClick={onBuyNow}
              >
                <Zap className="h-4 w-4" /> Buy now
              </Button>
            </div>
          </div>
        ) : (
          isSelectOption && (
            <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-red-500">
              <PackageX className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">Sorry, this product is sold out.</p>
            </div>
          )
        ))}

      {!isSelectOption && (options?.length ?? 0) > 0 && (
        <p className="text-sm text-muted-foreground">Select options to see price and buy.</p>
      )}
    </>
  )
}
