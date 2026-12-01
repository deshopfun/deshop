import { useSnackPresistStore } from '@/lib'
import { useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Compass, Heart, PackageOpen, Trash2 } from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { useShallow } from 'zustand/react/shallow'
import { useCollectList, useToggleCollect } from '@/hooks/queries/useCollect'
import RemoteImage from '@/components/Image/RemoteImage'
import Link from 'next/link'
import { stripHtml } from '@/utils/storyTime'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const Collect = () => {
  const collectQuery = useCollectList(true)
  const toggleCollect = useToggleCollect()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (collectQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (collectQuery.error as Error)?.message ||
          'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [collectQuery.isError, collectQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  const collectProduct = useMemo(
    () => (collectQuery.data || []).filter((item) => item.collect_type === 'product'),
    [collectQuery.data]
  )

  const onClickDelete = async (collectType: string, bindId: number) => {
    try {
      await toggleCollect.mutateAsync({ collect_type: collectType, bind_id: bindId })
      setSnackSeverity('success')
      setSnackMessage('Removed from favorites')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(
        getErrorMessage(e, 'Something went wrong. Please try again.')
      )
      setSnackOpen(true)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 py-2 sm:py-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-rose-500/10 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-rose-500/10" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
            <Heart className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              My Favorites
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {collectQuery.isLoading
                ? 'Loading…'
                : collectProduct.length > 0
                  ? `${collectProduct.length} saved product${collectProduct.length === 1 ? '' : 's'}`
                  : 'Products you save will show up here'}
            </p>
          </div>
        </div>
      </div>

      {collectQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : collectProduct.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {collectProduct.map((item, index) => {
            const plain = stripHtml(item.description || '').trim()
            return (
              <Card
                key={item.bind_id ?? index}
                className="group overflow-hidden border-border transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-500/30 hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden bg-muted">
                  <RemoteImage
                    src={GetAbosolutePathByRelative(item.image_srcs?.[0])}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute right-2.5 top-2.5 h-8 w-8 rounded-full opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
                    aria-label="Remove from favorites"
                    onClick={() => onClickDelete(item.collect_type, item.bind_id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>

                <CardContent className="space-y-2 p-3 sm:p-4">
                  <p className="line-clamp-2 text-sm font-semibold text-foreground">{item.title}</p>
                  {plain ? (
                    <p className="line-clamp-2 text-sm text-muted-foreground">{plain}</p>
                  ) : null}
                  <Button asChild className="mt-1 w-full rounded-xl" size="sm" variant="outline">
                    <Link href={`/products/${item.slug || item.bind_id}`}>View product</Link>
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <PackageOpen className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No favorites yet</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Save products you like while browsing — they&apos;ll appear here for quick access.
          </p>
          <Button asChild className="mt-5 rounded-xl bg-sky-500 hover:bg-sky-600">
            <Link href="/explore">
              <Compass className="mr-2 h-4 w-4" />
              Explore products
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}

export default Collect
