import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight, BookOpen, Loader2, Sparkles } from 'lucide-react'
import { useStoryList } from '@/hooks/queries/useStories'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { toStoryDate } from '@/utils/storyTime'
import { AccountBadge } from '@/components/AccountBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const StoryRail = () => {
  const storiesQuery = useStoryList(12)
  const stories = useMemo(() => {
    const list = [...(storiesQuery.data || [])]
    list.sort((a, b) => {
      const aw = a.boost_kind === 'story' ? a.boost_weight || 0 : 0
      const bw = b.boost_kind === 'story' ? b.boost_weight || 0 : 0
      if (aw !== bw) return bw - aw
      return (b.create_time || 0) - (a.create_time || 0)
    })
    return list.slice(0, 6)
  }, [storiesQuery.data])

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
            <BookOpen className="h-3.5 w-3.5" />
            Stories
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Product stories from creators
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Guides and deep dives behind the listings — read the why before you buy.
          </p>
        </div>
        <Link
          href="/explore"
          className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Browse market
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {storiesQuery.isLoading ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : stories.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-500/10 text-sky-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">No stories yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Creators can publish a story from their product listing.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((item, index) => {
            const created = toStoryDate(item.create_time)
            const cover = item.cover_image
              ? GetAbosolutePathByRelative(item.cover_image)
              : ''
            const avatar = item.user_avatar_url
              ? GetAbosolutePathByRelative(item.user_avatar_url, 'avatar')
              : ''
            const featured = index === 0 && stories.length > 1

            return (
              <Link
                key={item.slug || item.product_id}
                href={`/story/${item.slug}`}
                className={cn(
                  'group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-500/35 hover:shadow-lg',
                  featured && 'sm:col-span-2 sm:flex-row'
                )}
              >
                <div
                  className={cn(
                    'relative shrink-0 overflow-hidden bg-muted',
                    featured
                      ? 'aspect-[16/10] sm:aspect-auto sm:w-[46%] sm:self-stretch'
                      : 'aspect-[16/10]'
                  )}
                >
                  {cover ? (
                    <RemoteImage
                      src={cover}
                      alt={item.title}
                      fill
                      sizes={featured ? '(max-width: 640px) 100vw, 40vw' : '(max-width: 1024px) 50vw, 33vw'}
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      priority={index < 2}
                    />
                  ) : (
                    <div className="flex h-full min-h-[140px] w-full items-center justify-center bg-gradient-to-br from-sky-600 to-cyan-400 text-3xl font-bold text-white">
                      {(item.title || '?').charAt(0).toUpperCase()}
                    </div>
                  )}
                  {item.boost_kind === 'story' && (item.boost_weight || 0) > 0 ? (
                    <Badge className="absolute left-3 top-3 border-0 bg-sky-500/95 text-[10px] font-semibold text-white hover:bg-sky-500">
                      Boosted
                    </Badge>
                  ) : null}
                </div>

                <div
                  className={cn(
                    'flex min-w-0 flex-1 flex-col gap-2 p-4',
                    featured && 'sm:justify-center sm:p-6'
                  )}
                >
                  <p
                    className={cn(
                      'font-semibold leading-snug text-foreground transition-colors group-hover:text-sky-600',
                      featured ? 'text-lg sm:text-xl line-clamp-3' : 'text-sm line-clamp-2'
                    )}
                  >
                    {item.title}
                  </p>
                  {item.sub_title ? (
                    <p
                      className={cn(
                        'leading-relaxed text-muted-foreground',
                        featured ? 'line-clamp-3 text-sm' : 'line-clamp-2 text-xs'
                      )}
                    >
                      {item.sub_title}
                    </p>
                  ) : null}
                  <div className="mt-auto flex items-center gap-2 pt-1">
                    <Avatar className="h-7 w-7 border border-border">
                      {avatar ? <AvatarImage src={avatar} alt="" /> : null}
                      <AvatarFallback className="bg-muted text-[10px]">
                        {(item.username || '?').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 text-xs text-muted-foreground">
                      <p className="flex min-w-0 items-center gap-1 truncate font-medium text-foreground">
                        <span className="truncate">{item.username}</span>
                        <AccountBadge type={item.user_account_type} compact />
                      </p>
                      {created ? (
                        <p>
                          {created.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default StoryRail
