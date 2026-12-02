import Decimal from 'decimal.js'

/** API flags arrive as `"true"` / `"false"` strings — never truthy-check the raw string. */
export function isFlagTrue(value: string | boolean | null | undefined): boolean {
  if (typeof value === 'boolean') return value
  return String(value ?? '').trim().toLowerCase() === 'true'
}

export type PricedLineInput = {
  price?: string | number | null
  tax?: string | number | null
  tip?: string | number | null
  discounts?: string | number | null
  taxable?: string | boolean | null
  quantity?: number | null
}

export type LineAmounts = {
  qty: number
  unitPrice: Decimal
  subtotal: Decimal
  tax: Decimal
  tip: Decimal
  discount: Decimal
  /** subtotal + tax + tip − discount */
  total: Decimal
}

function d(value: string | number | null | undefined): Decimal {
  try {
    const n = new Decimal(value ?? 0)
    return n.isFinite() ? n : new Decimal(0)
  } catch {
    return new Decimal(0)
  }
}

/** Per-line amounts using the same formula as deshopserver order creation. */
export function calcLineAmounts(input: PricedLineInput): LineAmounts {
  const qty = Math.max(0, Number(input.quantity) || 0)
  const unitPrice = d(input.price)
  const subtotal = unitPrice.times(qty)
  const tax = isFlagTrue(input.taxable) ? d(input.tax).times(qty) : new Decimal(0)
  const tip = d(input.tip).times(qty)
  const discount = d(input.discounts).times(qty)
  const total = subtotal.plus(tax).plus(tip).minus(discount)
  return { qty, unitPrice, subtotal, tax, tip, discount, total }
}

export function sumLineAmounts(lines: PricedLineInput[]): Omit<LineAmounts, 'qty' | 'unitPrice'> & {
  qty: number
} {
  return lines.reduce(
    (acc, line) => {
      const a = calcLineAmounts(line)
      return {
        qty: acc.qty + a.qty,
        subtotal: acc.subtotal.plus(a.subtotal),
        tax: acc.tax.plus(a.tax),
        tip: acc.tip.plus(a.tip),
        discount: acc.discount.plus(a.discount),
        total: acc.total.plus(a.total),
      }
    },
    {
      qty: 0,
      subtotal: new Decimal(0),
      tax: new Decimal(0),
      tip: new Decimal(0),
      discount: new Decimal(0),
      total: new Decimal(0),
    }
  )
}

/** Buyer-facing label for the seller-set per-unit add-on (API field: tip). */
export const SERVICE_FEE_LABEL = 'Service fee'

export const PRICING_COPY = {
  price: 'Selling price charged per unit.',
  compareAt:
    'Display-only original price. Shown as a strikethrough next to the selling price when higher.',
  tip: 'Fixed amount added per unit at checkout. Leave empty for none.',
  discounts: 'Fixed amount subtracted per unit at checkout. Cannot exceed the selling price.',
  taxable: 'When on, the tax amount below is added per unit at checkout.',
  tax: 'Fixed tax amount per unit (not a percentage).',
  position: 'Sort order for this variant (lower numbers appear first).',
  sku: 'Internal stock code for your records. Optional.',
  barcode: 'Optional product code (UPC / ISBN / etc.).',
  inventory: 'How many units can be sold. Buyers cannot exceed this unless overselling is on.',
  overselling: 'Allow checkout even when inventory is 0. Useful for made-to-order digital goods.',
} as const
