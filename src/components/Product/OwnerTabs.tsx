import { useCallback, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { PRODUCT_TAB_DATAS } from '@/packages/constants'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Settings2, Package, Layers, BookOpen, Star, ArrowUpRight, X, Newspaper } from 'lucide-react'
import { cn } from '@/lib/utils'
import type {
  ProductFaqType,
  ProductHighlightType,
  ProductImageType,
  ProductOptionType,
  ProductSpecType,
} from '@/utils/types'
import { useRouter } from 'next/router'
import { ownerEditAnchor, useOwnerEdit, type OwnerEditTarget } from './OwnerEditContext'

const Product = dynamic(() => import('./Product'), {
  ssr: false,
  loading: () => <div className="p-4 text-sm text-muted-foreground">Loading editor…</div>,
})
const ProductVariant = dynamic(() => import('./Variant'), {
  ssr: false,
  loading: () => <div className="p-4 text-sm text-muted-foreground">Loading variants…</div>,
})
const ProductRating = dynamic(() => import('./Rating'), { ssr: false })
const ProductStory = dynamic(() => import('./Story'), {
  ssr: false,
  loading: () => <div className="p-4 text-sm text-muted-foreground">Loading story…</div>,
})
const ProductUpdatesEditor = dynamic(() => import('./Updates'), {
  ssr: false,
  loading: () => <div className="p-4 text-sm text-muted-foreground">Loading updates…</div>,
})

const TAB_ICONS = [Package, Layers, BookOpen, Newspaper, Star] as const

const TAB_TARGETS: (OwnerEditTarget | undefined)[] = [
  'basics',
  'variants',
  'story',
  undefined,
  'rating',
]

type Props = {
  productId: number
  title: string
  slug: string
  vendor: string
  productType: string
  tags: string
  description: string
  website: string
  video: string
  isPromote: string
  planImage: string
  planImageCaption: string
  planImageWebsite: string
  deliveryMode?: string
  deliveryType?: string
  deliveryConfig?: string
  options: ProductOptionType[]
  images: ProductImageType[]
  specs: ProductSpecType[]
  highlights: ProductHighlightType[]
  faqs: ProductFaqType[]
  productStatus: string
  currency: string
  username?: string
  tabValue: string
  setTabValue: (value: string) => void
  init: (id?: string | number) => Promise<void>
}

function statusStyle(status: string) {
  switch (status) {
    case 'active':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
    case 'draft':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-700'
    case 'archived':
      return 'border-border bg-muted text-muted-foreground'
    default:
      return 'border-border bg-muted text-muted-foreground'
  }
}

export default function OwnerTabs(props: Props) {
  const {
    tabValue,
    setTabValue,
    currency,
    init,
    username,
    productStatus,
    title,
    ...product
  } = props
  const router = useRouter()
  const { open, setOpen, openEdit, focusTarget, clearFocus } = useOwnerEdit()
  const scrollRef = useRef<HTMLDivElement>(null)
  const handleEditorSaved = useCallback(() => {
    void init(product.productId)
  }, [init, product.productId])

  useEffect(() => {
    if (!open || !focusTarget) return
    const anchor = ownerEditAnchor(focusTarget)
    if (!anchor) return

    let tries = 0
    const tick = () => {
      const root = scrollRef.current
      const el = root?.querySelector<HTMLElement>(`#${anchor}`)
      if (root && el) {
        // Scroll only the dialog panel — never the page (scrollIntoView would).
        const rootRect = root.getBoundingClientRect()
        const elRect = el.getBoundingClientRect()
        const top = Math.max(0, root.scrollTop + (elRect.top - rootRect.top) - 12)
        root.scrollTo({ top, behavior: 'smooth' })
        el.classList.add('ring-2', 'ring-sky-400/60', 'ring-offset-2')
        window.setTimeout(() => {
          el.classList.remove('ring-2', 'ring-sky-400/60', 'ring-offset-2')
        }, 1600)
        return
      }
      tries += 1
      if (tries < 12) window.setTimeout(tick, 80)
    }
    const id = window.setTimeout(tick, 120)
    return () => window.clearTimeout(id)
  }, [open, focusTarget, tabValue])

  return (
    <>
      <div className="rounded-xl border border-sky-500/25 bg-[linear-gradient(135deg,rgba(14,165,233,0.08),rgba(56,189,248,0.04))] p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-foreground">Manage this listing</p>
              <Badge
                variant="outline"
                className={cn('rounded-md text-[10px] capitalize', statusStyle(productStatus))}
              >
                {productStatus || 'unknown'}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Or use Edit on any section while you browse the page.
            </p>
          </div>
          <Button
            size="sm"
            className="h-9 shrink-0 gap-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
            onClick={() => openEdit()}
          >
            <Settings2 className="h-3.5 w-3.5" />
            Open editor
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRODUCT_TAB_DATAS.map((item, index) => {
            const Icon = TAB_ICONS[index] ?? Package
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openEdit(TAB_TARGETS[index])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card/80 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-sky-500/40 hover:bg-sky-500/5 hover:text-sky-700"
              >
                <Icon className="h-3.5 w-3.5 text-sky-600" />
                {item.title}
              </button>
            )
          })}
          {username ? (
            <button
              type="button"
              onClick={() => void router.push(`/manage/${username}?tab=products`)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              All products
              <ArrowUpRight className="h-3 w-3" />
            </button>
          ) : null}
        </div>
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) clearFocus()
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="flex max-h-[min(92vh,920px)] w-[min(96vw,1100px)] max-w-none flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-none"
          // File pickers steal focus; don't treat that as "click outside" and close the editor.
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          onFocusOutside={(e) => e.preventDefault()}
        >
          <div className="relative shrink-0 border-b border-border bg-[linear-gradient(135deg,#0ea5e9,#38bdf8)] px-5 py-4 pr-14 text-white sm:px-6 sm:pr-16">
            <DialogHeader className="gap-1">
              <DialogTitle className="text-lg font-bold text-white sm:text-xl">
                Product editor
              </DialogTitle>
              <DialogDescription className="truncate text-sm text-white/85">
                {title}
                {productStatus ? ` · ${productStatus}` : ''}
                {focusTarget ? ` · editing ${focusTarget}` : ''}
              </DialogDescription>
            </DialogHeader>
            <DialogClose asChild>
              <button
                type="button"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                aria-label="Close editor"
              >
                <X className="h-4 w-4" />
              </button>
            </DialogClose>
          </div>

          <Tabs
            value={tabValue}
            onValueChange={setTabValue}
            className="flex min-w-0 flex-col gap-0 overflow-hidden"
          >
            <div className="shrink-0 border-b border-border bg-muted/40 px-3 pt-3 sm:px-5">
              <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-none bg-transparent p-0 pb-0">
                {PRODUCT_TAB_DATAS.map((item, index) => {
                  const Icon = TAB_ICONS[index] ?? Package
                  return (
                    <TabsTrigger
                      key={item.id}
                      value={String(item.id)}
                      className="gap-1.5 rounded-t-lg rounded-b-none border border-transparent px-3 py-2.5 text-xs data-[state=active]:border-border data-[state=active]:border-b-card data-[state=active]:bg-card data-[state=active]:shadow-none sm:text-sm"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.title}
                    </TabsTrigger>
                  )
                })}
              </TabsList>
            </div>

            <div
              ref={scrollRef}
              className="max-h-[calc(min(92vh,920px)-8.75rem)] overflow-y-auto overscroll-contain bg-card px-4 py-4 sm:px-6 sm:py-5"
            >
              {/* flex-none: default TabsContent is flex-1 and inflated a huge empty bottom */}
              <TabsContent value="0" className="mt-0 flex-none outline-none">
                <Product
                  productId={product.productId}
                  title={title}
                  slug={product.slug}
                  vendor={product.vendor}
                  productType={product.productType}
                  tags={product.tags}
                  description={product.description}
                  website={product.website}
                  video={product.video}
                  isPromote={product.isPromote}
                  planImage={product.planImage}
                  planImageCaption={product.planImageCaption}
                  planImageWebsite={product.planImageWebsite}
                  deliveryMode={product.deliveryMode}
                  deliveryType={product.deliveryType}
                  deliveryConfig={product.deliveryConfig}
                  options={product.options}
                  images={product.images}
                  specs={product.specs}
                  highlights={product.highlights}
                  faqs={product.faqs}
                  productStatus={productStatus}
                  init={init}
                />
              </TabsContent>
              <TabsContent value="1" className="mt-0 flex-none outline-none">
                <ProductVariant
                  productId={product.productId}
                  options={product.options}
                  currency={currency}
                  onSaved={handleEditorSaved}
                />
              </TabsContent>
              <TabsContent value="2" className="mt-0 flex-none outline-none">
                <div id="edit-story" className="scroll-mt-4 rounded-xl transition-shadow">
                  <ProductStory
                    productId={product.productId}
                    onSaved={handleEditorSaved}
                  />
                </div>
              </TabsContent>
              <TabsContent value="3" className="mt-0 flex-none outline-none">
                <ProductUpdatesEditor productId={product.productId} />
              </TabsContent>
              <TabsContent value="4" className="mt-0 flex-none outline-none">
                <ProductRating productId={product.productId} />
              </TabsContent>
            </div>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  )
}
