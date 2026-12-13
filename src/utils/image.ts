import { getCategoryInfo } from '@/packages/constants'
import { Http } from './http/http'

export function GetAbosolutePathByRelative(
  src: string | undefined,
  type: 'image' | 'avatar' = 'image'
): string {
  if (!src || src == '')
    return type == 'image' ? '/images/default_image.png' : '/images/default_avatar.png'
  if (/^https?:\/\//i.test(src) || src.startsWith('blob:') || src.startsWith('data:')) {
    return src
  }
  return Http.baseHttpPath + src
}

export function GetImgSrcByProductType(type: string): string {
  const name = getCategoryInfo(type).icon || 'other'
  // Relative public path — must stay same-origin so next/image can optimize it.
  return `/images/product/${name}.svg`
}

/** Resolve natural pixel size for a relative or absolute image URL. */
export function getImageDimensions(
  src: string,
  absoluteSrc?: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !src) {
      resolve({ width: 100, height: 100 })
      return
    }
    const img = new window.Image()
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 100,
        height: img.naturalHeight || 100,
      })
    }
    img.onerror = () => resolve({ width: 100, height: 100 })
    img.src = absoluteSrc || GetAbosolutePathByRelative(src)
  })
}

export async function mapImagesWithDimensions(
  srcs: string[]
): Promise<{ src: string; width: number; height: number }[]> {
  return Promise.all(
    srcs.map(async (src) => {
      const { width, height } = await getImageDimensions(src)
      return { src, width, height }
    })
  )
}
