import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import MetaTags from '@/components/Common/MetaTags'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Loader2,
  ShoppingBag,
  Bookmark,
  Share2,
  RefreshCw,
  ArrowLeft,
  Clock3,
  CalendarDays,
} from 'lucide-react'
import { Http } from '@/utils/http/http'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import ImageLightbox from '../Image/ImageLightbox'
import { safeJsonLd } from '@/utils/seo'
import { useStoryBySlug } from '@/hooks/queries/useStories'
import { stripHtml, toStoryDate } from '@/utils/storyTime'
import { cn } from '@/lib/utils'
import { goLogin } from '@/utils/authRoute'

function estimateReadingTime(html: string) {
  const words = stripHtml(html).trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 220))
}

function formatStoryDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

type LoadState = 'loading' | 'error' | 'not-found' | 'ready'

const StoryDetails = () => {
  const router = useRouter()
  const slug = typeof router.query.id === 'string' ? router.query.id : ''
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxImages, setLightboxImages] = useState<string[]>([])

  const storyQuery = useStoryBySlug(slug, router.isReady && !!slug)
  const story = storyQuery.data

  const loadState: LoadState = !router.isReady
    ? 'loading'
    : !slug
      ? 'not-found'
      : storyQuery.isLoading || (storyQuery.isFetching && !story)
        ? 'loading'
        : storyQuery.isError && !story
          ? (storyQuery.error as Error)?.message?.toLowerCase().includes('not found')
            ? 'not-found'
            : 'error'
          : story
            ? 'ready'
            : 'not-found'

  const { uuid, isLogin } = useUserPresistStore(
    useShallow((state) => ({
      uuid: state.uuid,
      isLogin: state.isLogin,
    }))
  )

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }
  const showSuccess = (msg: string) => {
    setSnackSeverity('success')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  useEffect(() => {
    if (storyQuery.isError && loadState === 'error') {
      showError('Something went wrong. Please try again.')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyQuery.isError, loadState])

  const onRetry = () => {
    void storyQuery.refetch()
  }

  if (!router.isReady || loadState === 'loading') {
    return (
      <div className="flex justify-center py-32">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (loadState === 'error') {
    return (
      <div className="mx-auto max-w-xl px-4 py-32 text-center">
        <p className="text-xl text-foreground mb-4">Couldn&apos;t load this story</p>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          onClick={onRetry}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      </div>
    )
  }

  if (loadState === 'not-found' || !story) {
    return (
      <div className="mx-auto max-w-xl px-4 py-32 text-center">
        <p className="text-xl text-foreground mb-4">Story not found</p>
        <Link
          href="/"
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Back to home
        </Link>
      </div>
    )
  }

  const minutes = estimateReadingTime(story.render_body_html || '')
  const hasProduct = Boolean(story.product_slug || story.product_id)
  const productHref = hasProduct ? `/products/${story.product_slug || story.product_id}` : ''

  const tags = (story.product_tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  const createdAt = toStoryDate(story.create_time)
  const updatedAt = toStoryDate(story.update_time) || createdAt

  const coverSrc = story.cover_image
    ? story.cover_image.startsWith('http')
      ? story.cover_image
      : GetAbosolutePathByRelative(story.cover_image)
    : ''

  const avatarSrc = story.user_avatar_url
    ? GetAbosolutePathByRelative(story.user_avatar_url, 'avatar')
    : ''

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: story.title,
    description: story.sub_title,
    image: coverSrc || undefined,
    datePublished: createdAt?.toISOString(),
    dateModified: (updatedAt || createdAt)?.toISOString(),
    author: { '@type': 'Person', name: story.username || 'DESHOP' },
    publisher: { '@type': 'Organization', name: 'DESHOP', url: Http.baseHttpPath },
    mainEntityOfPage: `${Http.baseHttpPath}/story/${story.slug}`,
  }

  const onShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    try {
      if (navigator.share) {
        await navigator.share({ title: story.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        showSuccess('Link copied')
      }
    } catch {
      /* user cancelled native share */
    }
  }

  const onBookmark = () => {
    if (!isLogin || !uuid) {
      goLogin(router, router.asPath)
      return
    }
    showSuccess('Saved')
  }

  const openLightbox = (images: string[], index = 0) => {
    if (!images.length) return
    setLightboxImages(images)
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  return (
    <>
      <MetaTags title={story.title} description={story.sub_title} image={coverSrc} type="article" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />

      <article className="mx-auto w-full max-w-3xl">
        <div className="mb-6 sm:mb-8">
          <button
            type="button"
            onClick={() => {
              if (hasProduct) {
                void router.push(productHref)
                return
              }
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back()
                return
              }
              void router.push('/')
            }}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {hasProduct ? 'Back to product' : 'Back'}
          </button>
        </div>

        <header className="space-y-5 sm:space-y-6">
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.slice(0, 4).map((tag) => (
                <Badge key={tag} variant="secondary" className="rounded-full px-3 py-1 font-normal">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.15] text-foreground">
              {story.title}
            </h1>
            {story.sub_title && (
              <p className="text-lg sm:text-xl leading-relaxed text-muted-foreground">
                {story.sub_title}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-y border-border py-4">
            <button
              type="button"
              className="flex min-w-0 items-center gap-3 text-left group"
              onClick={() => void router.push(`/profile/${story.username}`)}
            >
              <Avatar className="size-11 shrink-0 overflow-hidden border border-border">
                {avatarSrc ? <AvatarImage src={avatarSrc} alt={story.username || 'Author'} /> : null}
                <AvatarFallback className="bg-muted text-sm font-medium">
                  {(story.username || 'D')[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground group-hover:text-sky-500 transition-colors">
                  {story.username || 'DESHOP'}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  {createdAt && (
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      <time dateTime={createdAt.toISOString()}>{formatStoryDate(createdAt)}</time>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock3 className="h-3.5 w-3.5" />
                    {minutes} min read
                  </span>
                </div>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5"
                onClick={onBookmark}
              >
                <Bookmark className="h-4 w-4" />
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5"
                onClick={onShare}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </header>

        {coverSrc && (
          <figure className="mt-8 sm:mt-10">
            <button
              type="button"
              className="relative block w-full overflow-hidden rounded-2xl border border-border bg-muted aspect-[2/1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              onClick={() => openLightbox([coverSrc])}
              aria-label="Open cover image"
            >
              <RemoteImage
                src={coverSrc}
                alt={story.title}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
                priority
              />
            </button>
            {story.cover_image_caption?.trim() && (
              <figcaption className="mt-3 text-center text-sm text-muted-foreground leading-relaxed">
                {story.cover_image_caption}
              </figcaption>
            )}
          </figure>
        )}

        <div
          className={cn(
            'mt-10 sm:mt-12',
            'prose prose-neutral dark:prose-invert max-w-none',
            'prose-headings:scroll-mt-24 prose-headings:font-semibold prose-headings:tracking-tight',
            'prose-h2:mt-10 prose-h2:mb-4 prose-h2:text-2xl',
            'prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-xl',
            'prose-p:text-[1.05rem] prose-p:leading-[1.8] prose-p:text-foreground/90',
            'prose-li:text-[1.05rem] prose-li:leading-[1.75]',
            'prose-a:text-sky-500 prose-a:no-underline hover:prose-a:underline',
            'prose-strong:text-foreground',
            'prose-blockquote:border-l-sky-500 prose-blockquote:text-muted-foreground',
            'prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:before:content-none prose-code:after:content-none',
            'prose-img:rounded-xl'
          )}
          dangerouslySetInnerHTML={{ __html: story.render_body_html || '' }}
        />

        <section className="mt-12 sm:mt-14 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <button
              type="button"
              className="shrink-0"
              onClick={() => void router.push(`/profile/${story.username}`)}
            >
              <Avatar className="size-14 overflow-hidden border border-border">
                {avatarSrc ? <AvatarImage src={avatarSrc} alt={story.username || 'Author'} /> : null}
                <AvatarFallback className="bg-muted text-base font-medium">
                  {(story.username || 'D')[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Written by</p>
              <button
                type="button"
                className="mt-1 text-base font-semibold text-foreground hover:text-sky-500 transition-colors"
                onClick={() => void router.push(`/profile/${story.username}`)}
              >
                {story.username || 'DESHOP'}
              </button>
              {story.user_bio && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{story.user_bio}</p>
              )}
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => void router.push(`/profile/${story.username}`)}
              >
                View profile
              </Button>
            </div>
          </div>
        </section>

        {hasProduct && (
          <section className="mt-6 overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-background to-background p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-sky-500">Featured product</p>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-xl font-semibold tracking-tight text-foreground truncate">
                  {story.product_title || 'View product on DESHOP'}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Continue from this story to the product listing.
                </p>
              </div>
              <Link href={productHref} className="shrink-0">
                <Button className="h-11 w-full sm:w-auto gap-2 bg-sky-500 hover:bg-sky-600 text-white">
                  <ShoppingBag className="h-4 w-4" />
                  View product
                </Button>
              </Link>
            </div>
          </section>
        )}
      </article>

      <ImageLightbox
        images={lightboxImages}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChange={setLightboxIndex}
      />
    </>
  )
}

export default StoryDetails
