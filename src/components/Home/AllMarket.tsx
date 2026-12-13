import { PRODUCT_CATEGORY_TREE, productTypesForCategoryId } from '@/packages/constants'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { PackageOpen, Loader2 } from 'lucide-react'
import { useProductListInfinite } from '@/hooks/queries/useProductList'
import { cn } from '@/lib/utils'
import HomeProductCard from '@/components/Home/HomeProductCard'

interface Props {
  productType?: string
}

const AllMarket = (props: Props) => {
  const [aisleId, setAisleId] = useState<string>(props.productType || 'ALL')

  const listFilter = useMemo(() => {
    if (aisleId === 'ALL') return { key: 'ALL' as const }
    const types = productTypesForCategoryId(aisleId)
    if (types.length === 1) return { productType: types[0], key: types[0] }
    return { productTypes: types.join(','), key: `aisle:${aisleId}` }
  }, [aisleId])

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, isError } =
    useProductListInfinite(listFilter)

  const products = useMemo(() => data?.pages.flatMap((page) => page) ?? [], [data])

  const handleShowMore = () => {
    if (isFetchingNextPage || !hasNextPage) return
    void fetchNextPage()
  }

  const categories = [
    { id: 'ALL', label: 'All' },
    ...PRODUCT_CATEGORY_TREE.map((n) => ({ id: n.id, label: n.label })),
  ]

  return (
    <div>
      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const isActive = aisleId === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setAisleId(cat.id)}
                className={cn(
                  'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <p className="text-sm">Something went wrong. Please try again.</p>
        </div>
      ) : products && products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            {products.map((item) => (
              <HomeProductCard key={item.product_id} product={item} />
            ))}
          </div>

          {hasNextPage ? (
            <div className="mt-8 flex justify-center">
              <Button
                variant="outline"
                className="h-11 min-w-[200px] rounded-full"
                onClick={handleShowMore}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Show more'
                )}
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <PackageOpen className="mb-3 h-10 w-10 opacity-40" />
          <p className="text-sm">No products in this aisle yet.</p>
        </div>
      )}
    </div>
  )
}

export default AllMarket
