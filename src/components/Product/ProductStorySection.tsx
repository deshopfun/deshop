import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { cn } from '@/lib/utils'
import { BookOpen, ChevronDown, ExternalLink } from 'lucide-react'
import type { ProductType } from '@/utils/types'
import SectionEditButton from './SectionEditButton'

type Props = {
  story?: ProductType['story'] | null
  storyHtml: string
  showStory: boolean
  setShowStory: (v: boolean | ((prev: boolean) => boolean)) => void
}

export default function ProductStorySection({
  story,
  storyHtml,
  showStory,
  setShowStory,
}: Props) {
  if (!story) {
    return (
      <section
        id="story"
        className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-500">
            <BookOpen className="h-3.5 w-3.5" />
            Product Story
          </div>
          <SectionEditButton target="story" label="Edit story" />
        </div>
        <div className="rounded-xl border border-dashed border-sky-500/30 bg-sky-500/5 px-4 py-8 text-center text-sm text-muted-foreground">
          No story yet. Click Edit story to share the product narrative.
        </div>
      </section>
    )
  }

  return (
    <section
      id="story"
      className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
    >
      <div className="flex items-start gap-4">
        <button
          type="button"
          aria-expanded={showStory}
          onClick={() => setShowStory((v) => !v)}
          className="group flex min-w-0 flex-1 items-start justify-between gap-4 text-left"
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-500">
              <BookOpen className="h-3.5 w-3.5" />
              Product Story
              {story.story_status !== 'active' && (
                <Badge variant="outline" className="text-[10px] font-normal">
                  {story.story_status}
                </Badge>
              )}
            </div>
            <h2 className="text-lg font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-sky-500 sm:text-xl">
              {story.title}
            </h2>
            {story.sub_title && (
              <p className="text-sm text-muted-foreground">{story.sub_title}</p>
            )}
          </div>

          <span className="mt-1 flex shrink-0 items-center gap-1 text-xs font-medium text-sky-500">
            {showStory ? 'Hide' : 'Read story'}
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-200',
                showStory && 'rotate-180'
              )}
            />
          </span>
        </button>
        <div className="mt-1 flex shrink-0 items-center gap-2">
          <SectionEditButton target="story" label="Edit" compact />
          <Link
            href={`/story/${story.slug}`}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-sky-500/40 hover:text-sky-500"
          >
            Full story
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {showStory && (
        <div className="mt-6 flex flex-col gap-6">
          {story.cover_image && (
            <figure className="flex flex-col gap-2">
              <div className="relative aspect-[2/1] w-full overflow-hidden rounded-xl border border-border bg-muted">
                <RemoteImage
                  src={GetAbosolutePathByRelative(story.cover_image)}
                  alt={story.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 720px"
                  className="object-cover"
                />
              </div>
              {story.cover_image_caption && (
                <figcaption className="text-center text-xs text-muted-foreground">
                  {story.cover_image_caption}
                </figcaption>
              )}
            </figure>
          )}

          <div
            className={cn(
              'prose prose-sm max-w-none prose-neutral dark:prose-invert',
              'prose-headings:font-semibold prose-a:text-sky-500 prose-a:no-underline hover:prose-a:underline',
              'prose-p:leading-relaxed'
            )}
            dangerouslySetInnerHTML={{ __html: storyHtml }}
          />

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setShowStory(false)}
              className="text-xs font-medium text-sky-500 hover:underline"
            >
              Collapse story
            </button>
            <Link
              href={`/story/${story.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-sky-500"
            >
              Open full page
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}
