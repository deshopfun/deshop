import { useRouter } from 'next/router'
import { PRODUCT_CATEGORY_TREE } from '@/packages/constants'
import { GetImgSrcByProductType } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { Card, CardContent } from '@/components/ui/card'

const ExploreProduct = () => {
  const router = useRouter()

  return (
    <div className="container mx-auto grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {PRODUCT_CATEGORY_TREE.map((node) => (
        <Card
          key={node.id}
          className="cursor-pointer overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
          onClick={() => {
            void router.push(`/explore?type=${node.id}`)
          }}
        >
          <div className="relative h-32 overflow-hidden">
            <RemoteImage
              src={GetImgSrcByProductType(node.id)}
              alt={node.label}
              fill
              sizes="16vw"
              className="object-cover"
            />
          </div>
          <CardContent className="p-2">
            <p className="truncate text-center text-sm font-medium">{node.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default ExploreProduct
