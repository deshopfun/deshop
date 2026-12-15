import Link from 'next/link'
import { useRouter } from 'next/router'
import { ArrowLeft, Loader2, Package } from 'lucide-react'
import RemoteImage from '@/components/Image/RemoteImage'
import { Button } from '@/components/ui/button'
import { useStoreCollectionBySlug } from '@/hooks/queries/useStoreCollection'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const CollectionPage = () => {
  const router = useRouter()
  const username = typeof router.query.user === 'string' ? router.query.user : ''
  const slug = typeof router.query.slug === 'string' ? router.query.slug : ''

  const collectionQuery = useStoreCollectionBySlug(
    username,
    slug,
    router.isReady && !!username && !!slug
  )
  const data = collectionQuery.data
  const collection = data?.collection
  const items = data?.products ?? []

  if (!router.isReady || collectionQuery.isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Loading collection…</span>
      </div>
    )
  }

  if (collectionQuery.isError || !collection) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Package className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
        <h1 className="text-xl font-semibold">Collection not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {getErrorMessage(
            collectionQuery.error,
            username
              ? `@${username} does not have a collection named “${slug}”.`
              : 'This store or collection may have been removed.'
          )}
        </p>
        <Button className="mt-6 rounded-xl" variant="outline" asChild>
          {username ? (
            <Link href={`/profile/${username}`}>View store</Link>
          ) : (
            <Link href="/explore">Browse Explore</Link>
          )}
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Button variant="ghost" className="mb-4 -ml-2 rounded-xl" asChild>
        <Link href={`/profile/${username}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          @{username}
        </Link>
      </Button>

      <header className="mb-8">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{collection.title}</h1>
        </div>
        {collection.description ? (
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            {collection.description}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            A curated collection from @{username}
          </p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          {items.length} listing{items.length === 1 ? '' : 's'}
        </p>
      </header>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center text-sm text-muted-foreground">
          No products in this collection yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.product_id}
              href={`/products/${item.slug || item.product_id}`}
              className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-sky-500/30 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] bg-muted">
                {item.image_src ? (
                  <RemoteImage
                    src={GetAbosolutePathByRelative(item.image_src)}
                    alt={item.title}
                    fill
                    sizes="33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : null}
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default CollectionPage
