import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { PRODUCT_CATEGORY_TREE, buildExploreCategoryHref } from '@/packages/constants'
import type { CategoryNode } from '@/packages/constants'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { GetImgSrcByProductType } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
}

/** Desktop mega menu: L1 aisle + L2 tiles (image + text). */
const TopCategoryMenu = ({ className }: Props) => {
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState(PRODUCT_CATEGORY_TREE[0]?.id ?? 'gift-cards')

  const activeAisle = useMemo(
    () => PRODUCT_CATEGORY_TREE.find((a) => a.id === activeId) ?? PRODUCT_CATEGORY_TREE[0],
    [activeId]
  )

  const l2Items: CategoryNode[] = activeAisle?.children ?? []

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            'h-10 gap-1 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-sky-500/10 hover:text-foreground',
            className
          )}
        >
          Categories
          <ChevronDown className={cn('h-4 w-4 transition', open && 'rotate-180')} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={8}
        className="w-[min(calc(100vw-1.5rem),44rem)] overflow-hidden p-0"
      >
        <div className="flex max-h-[min(70vh,26rem)] min-h-[14rem]">
          <div className="flex w-[11.5rem] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-border bg-muted/30 p-2">
            {PRODUCT_CATEGORY_TREE.map((aisle) => {
              const selected = aisle.id === activeId
              return (
                <button
                  key={aisle.id}
                  type="button"
                  onMouseEnter={() => setActiveId(aisle.id)}
                  onFocus={() => setActiveId(aisle.id)}
                  onClick={() => setActiveId(aisle.id)}
                  className={cn(
                    'rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors',
                    selected
                      ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {aisle.label}
                </button>
              )
            })}
          </div>

          <div className="min-w-0 flex-1 overflow-y-auto p-3 sm:p-4">
            {activeAisle ? (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{activeAisle.label}</p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {activeAisle.description}
                    </p>
                  </div>
                  <Link
                    href={buildExploreCategoryHref(activeAisle.id)}
                    onClick={() => setOpen(false)}
                    className="shrink-0 text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
                  >
                    View all
                  </Link>
                </div>

                {l2Items.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {l2Items.map((child) => (
                      <Link
                        key={child.id}
                        href={buildExploreCategoryHref(child.id)}
                        onClick={() => setOpen(false)}
                        className="group flex gap-3 rounded-xl border border-border/80 bg-card p-2.5 transition hover:border-sky-200 hover:bg-sky-500/5 dark:hover:border-sky-500/30"
                      >
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <RemoteImage
                            src={GetImgSrcByProductType(child.id)}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-contain p-1.5"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-tight text-foreground group-hover:text-sky-700 dark:group-hover:text-sky-300">
                            {child.label}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                            {child.description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link
                    href={buildExploreCategoryHref(activeAisle.id)}
                    onClick={() => setOpen(false)}
                    className="text-sm text-sky-600 hover:underline dark:text-sky-400"
                  >
                    Browse {activeAisle.label}
                  </Link>
                )}
              </>
            ) : null}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default TopCategoryMenu