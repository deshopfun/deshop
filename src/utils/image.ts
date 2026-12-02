import { PRODUCT_TYPE } from '@/packages/constants'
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

const PRODUCT_TYPE_IMAGE: Record<string, string> = {
  [PRODUCT_TYPE.OPENSOURCE]: 'open-source',
  [PRODUCT_TYPE.AI]: 'ai',
  [PRODUCT_TYPE.INFRASTRUCTURE]: 'infrastructure',
  [PRODUCT_TYPE.DEVTOOLS]: 'developer-tools',
  [PRODUCT_TYPE.DEFI]: 'defi',
  [PRODUCT_TYPE.EXCHANGE]: 'exchange',
  [PRODUCT_TYPE.WALLET]: 'wallet',
  [PRODUCT_TYPE.PAYMENTS]: 'payments',
  [PRODUCT_TYPE.NFT]: 'nft',
  [PRODUCT_TYPE.RWA]: 'rwa',
  [PRODUCT_TYPE.GAMING]: 'gaming',
  [PRODUCT_TYPE.SOCIAL]: 'social',
  [PRODUCT_TYPE.MEDIA]: 'media',
  [PRODUCT_TYPE.EDUCATION]: 'education',
  [PRODUCT_TYPE.PRODUCTIVITY]: 'productivity',
  [PRODUCT_TYPE.DAO]: 'dao',
  [PRODUCT_TYPE.IDENTITY]: 'identity',
  [PRODUCT_TYPE.SECURITY]: 'security',
  [PRODUCT_TYPE.DATA]: 'data',
  [PRODUCT_TYPE.OTHER]: 'other',
}

export function GetImgSrcByProductType(type: string): string {
  const name = PRODUCT_TYPE_IMAGE[type] ?? PRODUCT_TYPE_IMAGE[PRODUCT_TYPE.OTHER]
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
