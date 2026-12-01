import { isValidHttpUrl } from '@/utils/verify'

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Split option value CSV and trim each token (avoids " Professional" ≠ "Professional"). */
export function splitOptionValues(raw: string): string[] {
  return raw
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
}

export function variantAllowsOversell(inventoryPolicy?: string): boolean {
  return inventoryPolicy === 'true'
}

/** True when buyers can purchase this variant right now. */
export function variantIsPurchasable(variant?: {
  inventory_quantity?: number
  inventory_policy?: string
} | null): boolean {
  if (!variant) return false
  const qty = Number(variant.inventory_quantity ?? 0)
  if (Number.isFinite(qty) && qty > 0) return true
  return variantAllowsOversell(variant.inventory_policy)
}

/** Max selectable quantity; oversell uses a soft cap when stock is 0. */
export function variantMaxQuantity(variant?: {
  inventory_quantity?: number
  inventory_policy?: string
} | null): number {
  if (!variant) return 1
  const qty = Number(variant.inventory_quantity ?? 0)
  const stock = Number.isFinite(qty) ? Math.max(0, qty) : 0
  if (variantAllowsOversell(variant.inventory_policy)) {
    return Math.max(stock, 99)
  }
  return stock
}

export function normalizeProductSlug(raw: string): string {
  return raw.trim().toLowerCase()
}

export function isValidProductSlug(raw: string): boolean {
  const slug = normalizeProductSlug(raw)
  return slug.length > 0 && slug.length <= 120 && SLUG_RE.test(slug)
}

export function hasNonEmptyTags(raw: string): boolean {
  return raw
    .split(',')
    .map((t) => t.trim())
    .some(Boolean)
}

/** Returns an error message, or null if ok. */
export function validateOptionalHttpUrl(raw: string, label: string): string | null {
  const v = raw.trim()
  if (!v) return null
  if (!isValidHttpUrl(v)) return `Please enter a valid ${label}`
  return null
}

export type ProductBaseInput = {
  title: string
  slug: string
  productType: string
  tags: string
  description: string
  website?: string
  video?: string
  planImageWebsite?: string
}

/** Shared Create + Product Base Info checks. Returns first error message. */
export function validateProductBaseInput(input: ProductBaseInput): string | null {
  if (!input.title.trim()) return 'Please enter a title'
  if (!input.slug.trim()) return 'Please enter a product URL (slug)'
  if (!isValidProductSlug(input.slug)) {
    return 'Slug must use lowercase letters, numbers, and hyphens (e.g. my-product)'
  }
  if (!input.productType.trim()) return 'Please select a product type'
  if (!hasNonEmptyTags(input.tags)) return 'Please enter at least one tag'
  if (!input.description.trim()) return 'Please enter a description'
  return (
    validateOptionalHttpUrl(input.website ?? '', 'website URL') ||
    validateOptionalHttpUrl(input.video ?? '', 'video URL') ||
    validateOptionalHttpUrl(input.planImageWebsite ?? '', 'plan link URL')
  )
}
