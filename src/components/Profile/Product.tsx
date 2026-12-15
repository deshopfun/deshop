import { ProductType } from '@/utils/types'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { Badge } from '../ui/badge'
import Link from 'next/link'
import { Package, Pin } from 'lucide-react'

type StoreCollection = {
  id: number
  title: string
  slug: string
  description?: string
  product_ids?: number[]
}

interface Props {
  uuid?: string
  username?: string
  products?: ProductType[]
  collections?: StoreCollection[]
}

const ProfileProduct = ({ username, products, collections }: Props) => {
  const byId = new Map((products ?? []).map((p) => [p.product_id, p]))
  return (
    <div className="space-y-8">
      {(collections ?? []).length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Collections
          </h2>
          {(collections ?? []).map((col) => {
            const items = (col.product_ids ?? [])
              .map((id) => byId.get(id))
              .filter(Boolean) as ProductType[]
            if (items.length === 0) return null
            return (
              <div
                key={col.id}
                id={col.slug ? `collection-${col.slug}` : undefined}
                className="scroll-mt-24 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {username && col.slug ? (
                        <Link
                          href={`/collection/${encodeURIComponent(username)}/${encodeURIComponent(col.slug)}`}
                          className="hover:text-sky-600 hover:underline"
                        >
                          {col.title}
                        </Link>
                      ) : (
                        col.title
                      )}
                    </h3>
                    {col.description ? (
                      <p className="text-sm text-muted-foreground">{col.description}</p>
                    ) : null}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {items.map((item) => (
                    <Link
                      key={`${col.id}-${item.product_id}`}
                      href={`/products/${item.slug || item.product_id}`}
                      className="group block overflow-hidden rounded-xl border border-border"
                    >
                      <div className="relative aspect-[16/10] bg-muted">
                        {item.images?.[0]?.src ? (
                          <RemoteImage
                            src={GetAbosolutePathByRelative(item.images[0].src)}
                            alt={item.title}
                            fill
                            sizes="33vw"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <p className="line-clamp-2 p-2 text-xs font-medium">{item.title}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {products?.length
              ? `${products.length} listing${products.length === 1 ? '' : 's'}`
              : 'No products yet'}
          </p>
        </div>
      </div>

      {products && products.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[...products]
            .sort((a, b) => Number(!!b.profile_pinned) - Number(!!a.profile_pinned))
            .map((item, index) => (
            <Link
              key={item.product_id ?? index}
              href={`/products/${item.slug || item.product_id}`}
              className="group block"
            >
              <article className="h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-500/30 hover:shadow-md">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  {item.images?.[0]?.src ? (
                    <RemoteImage
                      src={GetAbosolutePathByRelative(item.images[0].src)}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <Package className="h-8 w-8 opacity-40" />
                    </div>
                  )}
                  {item.profile_pinned ? (
                    <Badge className="absolute left-3 top-3 gap-1 border-0 bg-sky-600/95 text-white hover:bg-sky-600">
                      <Pin className="h-3 w-3" />
                      Pinned
                    </Badge>
                  ) : null}
                  {item.product_status === 'active' && (
                    <Badge className="absolute right-3 top-3 border-0 bg-emerald-500/90 text-white hover:bg-emerald-500/90">
                      Active
                    </Badge>
                  )}
                </div>

                <div className="space-y-3 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground">
                      {item.title}
                    </h3>
                    {item.product_type && (
                      <Badge variant="secondary" className="mt-0.5 shrink-0 font-normal">
                        {item.product_type}
                      </Badge>
                    )}
                  </div>

                  {item.vendor && (
                    <p className="truncate text-sm text-muted-foreground">@{item.vendor}</p>
                  )}

                  {item.tags && item.tags.trim() && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags
                        .split(',')
                        .map((tag) => tag.trim())
                        .filter(Boolean)
                        .slice(0, 4)
                        .map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs font-normal">
                            {tag}
                          </Badge>
                        ))}
                    </div>
                  )}
                </div>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <Package className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-foreground">No products yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Products created by this user will show up here.
          </p>
        </div>
      )}
      </div>
    </div>
  )
}

export default ProfileProduct
