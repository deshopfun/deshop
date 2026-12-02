import { PRODUCT_TYPE } from '@/packages/constants'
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
  const [currentProductType, setCurrentProductType] = useState<string>(props.productType || 'ALL')

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, isError } =
    useProductListInfinite(currentProductType)

  const products = useMemo(() => data?.pages.flatMap((page) => page) ?? [], [data])

  const handleCategoryClick = (productType: string) => {
    if (productType === currentProductType) return
    setCurrentProductType(productType)
  }

  const handleShowMore = () => {
    if (isFetchingNextPage || !hasNextPage) return
    void fetchNextPage()
  }

  const categories = [['ALL', 'ALL'], ...Object.entries(PRODUCT_TYPE)]

  return (
    <div>
      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map(([key, value]) => {
            const isActive = currentProductType === value

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCategoryClick(value)}
                className={cn(
                  'whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                {value === 'ALL' ? 'All' : value}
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
                  'Show more products'
                )}
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 py-20 text-muted-foreground">
          <PackageOpen className="mb-3 h-14 w-14 opacity-30" />
          <p className="text-sm font-medium text-foreground">No products in this category yet</p>
          <p className="mt-1 text-sm">Be the first to list here and claim the shelf.</p>
        </div>
      )}
    </div>
  )
}

export default AllMarket
