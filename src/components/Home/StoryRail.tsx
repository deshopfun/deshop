import Link from 'next/link'
import { ArrowRight, BookOpen, Loader2, Sparkles } from 'lucide-react'
import { useStoryList } from '@/hooks/queries/useStories'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { toStoryDate } from '@/utils/storyTime'
import { goCreateProduct } from '@/utils/authRoute'
import { useRouter } from 'next/router'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const StoryRail = () => {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )
  const storiesQuery = useStoryList(8)
  const stories = storiesQuery.data || []

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
            <BookOpen className="h-3.5 w-3.5" />
            Stories
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Product stories from creators
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Long-form pages that sell the why — cover, highlights, FAQ, and a shareable link for your
            listing.
          </p>
        </div>
        <button
          type="button"
          onClick={() => goCreateProduct(router, isLogin)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 text-sm font-medium text-sky-700 transition-colors hover:bg-sky-500/15 dark:text-sky-300"
        >
          Write a story
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {storiesQuery.isLoading ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : stories.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-500/10 text-sky-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">No stories yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Publish a story from your product to claim this shelf.
            </p>
          </div>
        </div>
      ) : (
        <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {stories.map((item, index) => {
            const created = toStoryDate(item.create_time)
            const cover = item.cover_image
              ? GetAbosolutePathByRelative(item.cover_image)
              : ''
            const avatar = item.user_avatar_url
              ? GetAbosolutePathByRelative(item.user_avatar_url, 'avatar')
              : ''

            return (
              <Link
                key={item.slug || item.product_id}
                href={`/story/${item.slug}`}
                className={cn(
                  'group relative block w-[78%] max-w-[320px] shrink-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-500/35 hover:shadow-lg sm:w-[260px]',
                  index === 0 && 'sm:w-[300px]'
                )}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                  {cover ? (
                    <>
                      <RemoteImage
                        src={cover}
                        alt=""
                        aria-hidden
                        fill
                        sizes="300px"
                        className="scale-110 object-cover opacity-40 blur-2xl"
                        priority={index < 2}
                      />
                      <RemoteImage
                        src={cover}
                        alt={item.title}
                        fill
                        sizes="300px"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        priority={index < 2}
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-600 to-cyan-400 text-4xl font-bold text-white">
                      {(item.title || '?').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2.5 p-4">
                    <p className="line-clamp-3 text-base font-semibold leading-snug text-white">
                      {item.title}
                    </p>
                    {item.sub_title ? (
                      <p className="line-clamp-2 text-xs leading-relaxed text-white/75">
                        {item.sub_title}
                      </p>
                    ) : null}
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7 border border-white/30">
                        {avatar ? <AvatarImage src={avatar} alt="" /> : null}
                        <AvatarFallback className="bg-white/20 text-[10px] text-white">
                          {(item.username || '?').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 text-xs text-white/85">
                        <p className="truncate font-medium">{item.username}</p>
                        {created ? (
                          <p className="text-white/60">
                            {created.toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </p>
                        ) : null}
                      </div>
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
