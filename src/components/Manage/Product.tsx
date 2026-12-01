import { useEffect } from 'react'
import { useSnackPresistStore } from '@/lib'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package, Plus, ExternalLink, PackageOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import Link from 'next/link'
import { useManageProducts } from '@/hooks/queries/useManage'

const statusConfig: Record<string, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  archived: { label: 'Archived', className: 'bg-sky-500/10 text-sky-600 border-sky-500/20' },
  draft: { label: 'Draft', className: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
}

const ManageProduct = () => {
  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const productsQuery = useManageProducts()
  const products = productsQuery.data ?? []
  const loading = productsQuery.isLoading

  useEffect(() => {
    if (productsQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (productsQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [productsQuery.isError, productsQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Package className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">All Products</h3>
            <p className="text-xs text-muted-foreground">
              {loading
                ? 'Loading…'
                : `${products.length} product${products.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        <Button className="h-9 gap-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600" asChild>
          <Link href="/create">
            <Plus className="h-4 w-4" /> New Product
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((item, index) => {
            const status = statusConfig[item.product_status ?? 'draft']
            return (
              <Link
                key={item.product_id ?? index}
                href={`/products/${item.slug || item.product_id}`}
                className="block"
              >
                <Card className="group h-full overflow-hidden rounded-2xl border-border transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                  <div className="relative h-44 overflow-hidden bg-muted">
                    <RemoteImage
                      src={GetAbosolutePathByRelative(item.images?.[0]?.src)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute right-2 top-2">
                      <span
                        className={cn(
                          'rounded-full border px-2 py-1 text-xs font-semibold',
                          status.className
                        )}
                      >
                        {status.label}
                      </span>
                    </div>
                  </div>

                  <CardContent className="flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 flex-1 text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <Badge className="shrink-0 border-sky-500/20 bg-sky-500/10 text-xs text-sky-600">
                        {item.product_type}
                      </Badge>
                    </div>

                    {item.tags && (
                      <div className="flex flex-wrap gap-1">
                        {item.tags
                          .split(',')
                          .slice(0, 3)
                          .map((tag, i) => (
                            <span
                              key={i}
                              className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                            >
                              {tag.trim()}
                            </span>
                          ))}
                        {item.tags.split(',').length > 3 && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                            +{item.tags.split(',').length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-1 flex items-center gap-1 text-xs text-sky-600 opacity-0 transition-opacity group-hover:opacity-100">
                      <ExternalLink className="h-3 w-3" />
                      View product
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="font-semibold text-foreground">No products yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first product and start selling.
          </p>
          <Button className="mt-5 gap-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600" asChild>
            <Link href="/create">
              <Plus className="h-4 w-4" /> Create Product
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}

export default ManageProduct