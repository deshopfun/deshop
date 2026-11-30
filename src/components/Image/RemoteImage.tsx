import Image, { ImageProps } from 'next/image'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

type Props = Omit<ImageProps, 'src' | 'alt'> & {
  src?: string | null
  alt: string
  fallbackSrc?: string
  className?: string
}

function isSvgSrc(value: string) {
  return /\.svg(?:$|\?)/i.test(value)
}

/**
 * next/image wrapper that tolerates empty/remote API URLs and falls back gracefully.
 *
 * Non-fill images get default `h-auto w-auto` so Tailwind preflight / single-axis
 * sizing (e.g. `w-full`) keeps aspect ratio. tw-merge lets callers override with
 * explicit `h-*` / `w-*` pairs.
 *
 * SVGs skip the optimizer — Next `/_next/image` returns 400 for SVG by default,
 * which made category / icon images disappear.
 */
export default function RemoteImage({
  src,
  alt,
  fallbackSrc = '/images/default_image.png',
  className,
  fill,
  unoptimized,
  ...rest
}: Props) {
  const resolved = src && src.length > 0 ? src : fallbackSrc
  const [current, setCurrent] = useState(resolved)

  useEffect(() => {
    setCurrent(resolved)
  }, [resolved])

  const skipOptimizer = unoptimized ?? isSvgSrc(current)

  return (
    <Image
      {...rest}
      fill={fill}
      src={current}
      alt={alt}
      unoptimized={skipOptimizer}
      className={cn(!fill && 'h-auto w-auto', className)}
      onError={() => {
        if (current !== fallbackSrc) setCurrent(fallbackSrc)
      }}
    />
  )
}
