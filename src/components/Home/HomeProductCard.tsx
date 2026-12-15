import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { toPlainSnippet } from '@/utils/storyTime'
import type { ProductType } from '@/utils/types'
import { Sparkles } from 'lucide-react'
import DisplayMoney from '@/components/Currency/DisplayMoney'
import ProductBoostBadge from '@/components/Product/ProductBoostBadge'

type HomeProductCardProps = {
  product: ProductType
  priority?: boolean
}

const HomeProductCard = ({ product, priority = false }: HomeProductCardProps) => {
  const isFeatured = product.is_promote === 'true'
  const imageSrc = GetAbosolutePathByRelative(product.images?.[0]?.src)
  const variant = product.variants?.[0]
  const snippet = toPlainSnippet(product.body_html || '')

  return (
    <Link href={`/products/${product.slug || product.product_id}`} className="block h-full">
      <Card className="group h-full overflow-hidden border-border transition-all duration-300 hover:-translate-y-1 hover:border-sky-500/35 hover:shadow-lg">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          <RemoteImage
            src={imageSrc}
            alt=""
            aria-hidden="true"
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            className="scale-110 object-cover opacity-50 blur-xl"
            priority={priority}
          />
          <RemoteImage
            src={imageSrc}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            className="object-contain transition-transform duration-500 group-hover:scale-[1.04]"
            priority={priority}
          />
          {isFeatured ? (
            <Badge className="absolute left-2 top-2 gap-1 border-0 bg-amber-500/95 text-[10px] font-semibold text-white hover:bg-amber-500">
              <Sparkles className="h-3 w-3" />
              Featured
            </Badge>
          ) : (
            <ProductBoostBadge
              boostWeight={product.boost_weight}
              boostKind={product.boost_kind}
              boostEndsAt={product.boost_ends_at}
              showCountdown
            />
          )}
        </div>

        <CardContent className="flex flex-col gap-1.5 p-3">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-sky-600">
            {product.title}
          </p>

          {snippet ? (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{snippet}</p>
          ) : null}

          {isFeatured ? (
            <p className="mt-auto pt-1 text-xs font-medium text-amber-700 dark:text-amber-300">
              Compare plans · open listing
            </p>
          ) : variant ? (
            <div className="mt-auto flex items-end justify-between gap-2 pt-1">
              <div>
                {variant.option ? (
                  <p className="text-[11px] text-muted-foreground">{variant.option}</p>
                ) : null}
                <p className="text-base font-bold tabular-nums text-sky-600 dark:text-sky-400">
                  <DisplayMoney amount={variant.price} fromCurrency={product.currency} />
                </p>
              </div>
              <p className="pb-0.5 text-[11px] text-muted-foreground">
                {variant.inventory_quantity} left
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </Link>
  )
}

export default HomeProductCard
