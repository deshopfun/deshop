import { CURRENCYS } from '@/packages/constants/currency'
import { PRODUCT_TYPE } from '@/packages/constants'
import { useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PackageOpen, Loader2 } from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import Link from 'next/link'
import { useProductListInfinite } from '@/hooks/queries/useProductList'
import RemoteImage from '@/components/Image/RemoteImage'
import { cn } from '@/lib/utils'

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
    fetchNextPage()
  }

  const categories = [['ALL', 'ALL'], ...Object.entries(PRODUCT_TYPE)]

  return (
    <div>
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map(([key, value]) => {
            const isActive = currentProductType === value

            return (
              <button
                key={key}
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
          <p className="text-sm">The network error occurred. Please try again later</p>
        </div>
      ) : products && products.length > 0 ? (
        <>
          <div className="container mx-auto grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            {products.map((item, index) => (
              <Link
                key={item.product_id ?? index}
                href={`/products/${item.slug || item.product_id}`}
                className="block"
              >
                <Card className="group h-full overflow-hidden border-border transition-all duration-200 hover:-translate-y-1 hover:border-sky-500/30 hover:shadow-md">
                  <div className="relative h-48 w-full overflow-hidden bg-muted">
                    <RemoteImage
                      src={GetAbosolutePathByRelative(item.images?.[0]?.src)}
                      alt=""
                      aria-hidden="true"
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                      className="scale-110 object-cover opacity-60 blur-xl"
                    />
                    <RemoteImage
                      src={GetAbosolutePathByRelative(item.images?.[0]?.src)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                      className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <CardContent className="flex flex-col gap-1 p-3">
                    <p className="line-clamp-2 text-sm font-semibold text-foreground">{item.title}</p>

                    {item.is_promote === 'true' ? (
                      <p className="line-clamp-3 text-sm text-muted-foreground">{item.body_html}</p>
                    ) : (
                      <>
                        {item.variants && item.variants.length > 0 && (
                          <>
                            <p className="text-xs text-muted-foreground">{item.variants[0].option}</p>
                            <div className="mt-1 flex items-center justify-between">
                              <p className="text-base font-bold text-red-500">
                                {CURRENCYS.find((c) => c.name === item.currency)?.code}
                                {item.variants[0].price}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {item.variants[0].inventory_quantity} in stock
                              </p>
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {hasNextPage && (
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
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <PackageOpen className="mb-4 h-16 w-16 opacity-30" />
          <p className="mt-1 text-sm">More products will be displayed here in the future.</p>
        </div>
      )}
    </div>
  )
}

export default AllMarket
