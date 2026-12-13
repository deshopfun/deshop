import { PRODUCT_CATEGORY_TREE, findCategoryByProductType } from '@/packages/constants'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'

type Props = {
  value: string
  onChange: (productType: string) => void
  className?: string
  /** Prefer Guides aisle when picking Featured listings */
  preferGuides?: boolean
}

export default function CategorySelect({ value, onChange, className, preferGuides }: Props) {
  const hit = findCategoryByProductType(value)
  const l1Id = hit?.l1.id ?? (preferGuides ? 'guides' : PRODUCT_CATEGORY_TREE[0]?.id)
  const l1 = PRODUCT_CATEGORY_TREE.find((n) => n.id === l1Id) ?? PRODUCT_CATEGORY_TREE[0]
  const children = l1?.children ?? []

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-col gap-1.5">
        <Label>
          Category <span className="text-red-500">*</span>
        </Label>
        <div className="flex flex-wrap gap-2">
          {PRODUCT_CATEGORY_TREE.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                const first = node.children?.[0]?.productType
                if (first) onChange(first)
              }}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm transition-all duration-150',
                l1?.id === node.id
                  ? 'border-sky-500 bg-sky-500 text-white'
                  : 'border-border text-muted-foreground hover:border-sky-500/40 hover:text-sky-600'
              )}
            >
              {node.label}
              {node.kind === 'guides' ? (
                <span className="ml-1 text-[10px] opacity-80">guide</span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {children.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <Label>Subcategory</Label>
          <div className="flex flex-wrap gap-2">
            {children.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => child.productType && onChange(child.productType)}
                className={cn(
                  'rounded-xl border px-3 py-1.5 text-sm transition-all duration-150',
                  value === child.productType
                    ? 'border-sky-500 bg-sky-500/10 font-medium text-sky-700 dark:text-sky-300'
                    : 'border-border text-muted-foreground hover:border-sky-500/40 hover:text-foreground'
                )}
              >
                {child.label}
              </button>
            ))}
          </div>
          {hit?.l2?.description ? (
            <p className="text-[11px] text-muted-foreground">{hit.l2.description}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
