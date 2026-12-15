import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Loader2,
  Bookmark,
  Share2,
  RefreshCw,
  ArrowLeft,
  Clock3,
  CalendarDays,
} from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import ImageLightbox from '../Image/ImageLightbox'
import { useStoryBySlug } from '@/hooks/queries/useStories'
import { stripHtml, toPlainSnippet, toStoryDate } from '@/utils/storyTime'
import { cn } from '@/lib/utils'
import { goLogin } from '@/utils/authRoute'
import { COLLECT_TYPE } from '@/packages/constants'
import { useToggleCollect } from '@/hooks/queries/useCollect'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import {
  StoryAboutSection,
  StoryCompareSection,
  StoryFaqSection,
  StoryFeaturedPeersSection,
  StoryHighlightsSection,
  StoryProductCta,
  StorySpecsSection,
  StoryTractionSection,
} from './ProductExtras'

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

  // Must stay above the loading / error returns. Calling this only after
  // the story arrives changes the hook count and React throws error #310.
  const toggleCollect = useToggleCollect()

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

  const sectionNav = [
    { id: 'story', label: 'Story' },
    story.render_product_body_html ? { id: 'product-about', label: 'Product' } : null,
    (story.highlights?.length ?? 0) > 0 ? { id: 'highlights', label: 'Highlights' } : null,
    story.stats ? { id: 'traction', label: 'Traction' } : null,
    story.featured_compare && story.featured_compare.featured_count > 0
      ? { id: 'compare', label: 'vs Featured' }
      : null,
    (story.specs?.length ?? 0) > 0 ? { id: 'specs', label: 'Specs' } : null,
    (story.faqs?.length ?? 0) > 0 ? { id: 'faq', label: 'FAQ' } : null,
  ].filter(Boolean) as { id: string; label: string }[]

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

  const onBookmark = async () => {
    if (!isLogin || !uuid) {
      goLogin(router, router.asPath)
      return
    }
    if (!story?.product_id) {
      showError('No linked product to save')
      return
    }
    try {
      await toggleCollect.mutateAsync({
        collect_type: COLLECT_TYPE.PRODUCT,
        bind_id: story.product_id,
      })
      showSuccess('Saved to favorites')
    } catch (e) {
      showError(getErrorMessage(e, 'Could not save'))
    }
  }

  const openLightbox = (images: string[], index = 0) => {
    if (!images.length) return
    setLightboxImages(images)
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const isFeatured = story.stats?.is_promote === 'true'

  return (
    <>
      <div className="relative -mx-3 -mt-4 min-h-[40vh] overflow-hidden border-b border-border bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.12),transparent_55%),linear-gradient(180deg,hsl(var(--card)),hsl(var(--background)))] sm:-mx-4 sm:-mt-5 lg:-mx-6 lg:-mt-6">
        {coverSrc ? (
          <button
            type="button"
            className="absolute inset-0 block w-full focus-visible:outline-none"
            onClick={() => openLightbox([coverSrc])}
            aria-label="Open cover image"
          >
            <RemoteImage
              src={coverSrc}
              alt=""
              aria-hidden
              fill
              sizes="100vw"
              className="object-cover opacity-35 blur-2xl"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/55 to-background" />
          </button>
        ) : null}

        <div className="relative mx-auto w-full max-w-3xl px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8">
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
            className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {hasProduct ? 'Back to product' : 'Back'}
          </button>

          <header className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {isFeatured ? (
                <Badge className="rounded-full bg-amber-500/15 text-amber-700 hover:bg-amber-500/15">
                  Featured guide
                </Badge>
              ) : null}
              {tags.slice(0, 4).map((tag) => (
                <Badge key={tag} variant="secondary" className="rounded-full px-3 py-1 font-normal">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[2.85rem]">
                {story.title}
              </h1>
              {story.sub_title ? (
                <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                  {story.sub_title}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-4 border-t border-border/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                className="group flex min-w-0 items-center gap-3 text-left"
                onClick={() => void router.push(`/profile/${story.username}`)}
              >
                <Avatar className="size-11 shrink-0 overflow-hidden border border-border shadow-sm">
                  {avatarSrc ? (
                    <AvatarImage src={avatarSrc} alt={story.username || 'Author'} />
                  ) : null}
                  <AvatarFallback className="bg-muted text-sm font-medium">
                    {(story.username || 'D')[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-sky-500">
                    {story.username || 'DESHOP'}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    {createdAt ? (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        <time dateTime={createdAt.toISOString()}>
                          {formatStoryDate(createdAt)}
                        </time>
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-3.5 w-3.5" />
                      {minutes} min read
                    </span>
                    {updatedAt &&
                    createdAt &&
                    updatedAt.getTime() - createdAt.getTime() > 60_000 ? (
                      <span>Updated {formatStoryDate(updatedAt)}</span>
                    ) : null}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 rounded-xl bg-background/70"
                  onClick={onBookmark}
                >
                  <Bookmark className="h-4 w-4" />
                  Save
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 rounded-xl bg-background/70"
                  onClick={onShare}
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </div>
            </div>
          </header>
        </div>
      </div>

      <article className="mx-auto w-full max-w-3xl">
        {coverSrc ? (
          <figure className="-mt-6 sm:-mt-8">
            <button
              type="button"
              className="relative block aspect-[2/1] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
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
            {story.cover_image_caption?.trim() ? (
              <figcaption className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
                {story.cover_image_caption}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        {sectionNav.length > 1 ? (
          <nav className="sticky top-0 z-20 mt-8 border-b border-border bg-background/90 py-2.5 backdrop-blur sm:rounded-xl sm:border sm:px-3">
            <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {sectionNav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    document.getElementById(item.id)?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    })
                  }
                  className="shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        ) : null}

        <div
          id="story"
          className={cn(
            'mt-10 scroll-mt-28 sm:mt-12',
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

        {hasProduct ? (
          <div className="mt-12 space-y-12 sm:mt-14 sm:space-y-14">
            {hasProduct ? (
              <StoryProductCta
                href={productHref}
                title={story.product_title}
                startingPrice={story.stats?.starting_price}
                currency={story.stats?.currency || story.currency}
                isPromote={story.stats?.is_promote}
              />
            ) : null}

            <StoryAboutSection
              html={story.render_product_body_html}
              productTitle={story.product_title}
            />
            <StoryHighlightsSection items={story.highlights} />
            <StoryTractionSection stats={story.stats} productTitle={story.product_title} />
            <StoryCompareSection stats={story.stats} compare={story.featured_compare} />
            <StoryFeaturedPeersSection peers={story.featured_peers} />
            <StorySpecsSection items={story.specs} />
            <StoryFaqSection items={story.faqs} />

            <StoryProductCta
              href={productHref}
              title={story.product_title}
              startingPrice={story.stats?.starting_price}
              currency={story.stats?.currency || story.currency}
              isPromote={story.stats?.is_promote}
            />
          </div>
        ) : null}

        <section className="mt-12 rounded-2xl border border-border bg-card p-5 sm:mt-14 sm:p-6">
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
                className="mt-1 text-base font-semibold text-foreground transition-colors hover:text-sky-500"
                onClick={() => void router.push(`/profile/${story.username}`)}
              >
                {story.username || 'DESHOP'}
              </button>
              {(() => {
                const bio = toPlainSnippet(story.user_bio)
                return bio ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{bio}</p>
                ) : null
              })()}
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
