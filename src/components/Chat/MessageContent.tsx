import { useState } from 'react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import ImageLightbox from '@/components/Image/ImageLightbox'
import { cn } from '@/lib/utils'

const URL_RE = /(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g

function isHttpUrl(value: string) {
  return /^https?:\/\/[^\s<]+[^<.,:;"')\]\s]$/.test(value)
}

function linkifyText(text: string, inverse?: boolean) {
  const parts = text.split(URL_RE)
  return parts.map((part, i) => {
    if (isHttpUrl(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'break-all underline',
            inverse ? 'text-sky-100 hover:text-white' : 'text-sky-600 hover:text-sky-700'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      )
    }
    return <span key={i}>{part}</span>
  })
}

export default function MessageContent({
  content,
  contentType,
  inverse,
}: {
  content: string
  contentType?: string
  inverse?: boolean
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false)

  if (contentType === 'image') {
    const src = GetAbosolutePathByRelative(content) || content
    return (
      <>
        <button
          type="button"
          className="block overflow-hidden rounded-xl text-left"
          onClick={() => setLightboxOpen(true)}
          aria-label="View image"
        >
          <div className="relative h-48 w-56 max-w-full cursor-zoom-in bg-black/10">
            <RemoteImage src={src} alt="Shared image" fill sizes="224px" className="object-cover" />
          </div>
        </button>
        <ImageLightbox
          images={[src]}
          index={0}
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          onChange={() => {}}
        />
      </>
    )
  }

  return <p className="whitespace-pre-wrap break-words">{linkifyText(content, inverse)}</p>
}
