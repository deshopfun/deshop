import { SITE_URL } from '@/packages/constants/general'

/** Strip `undefined` so Next.js getServerSideProps can serialize the object. */
export function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function plainTextFromHtml(html?: string | null, maxLen = 160): string {
  if (!html) return ''
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!maxLen || text.length <= maxLen) return text
  return text.slice(0, maxLen).trim()
}

/** Current site origin. Prefer the browser origin so local/dev never hardcodes production. */
export function getSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
  if (configured) return configured
  return SITE_URL || 'https://deshop.space'
}

/** SSR origin from env, then request host headers, then production default. */
export function resolveSiteOrigin(req?: {
  headers?: Record<string, string | string[] | undefined>
}): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
  if (configured) return configured

  const headers = req?.headers
  if (headers) {
    const forwardedProto = headers['x-forwarded-proto']
    const proto = (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto)
      ?.split(',')[0]
      ?.trim()
    const forwardedHost = headers['x-forwarded-host']
    const hostHeader =
      (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || headers.host
    const host = hostHeader?.split(',')[0]?.trim()
    if (host) return `${proto || 'https'}://${host}`
  }

  return SITE_URL || 'https://deshop.space'
}

export function toAbsoluteUrl(pathOrUrl: string, origin = getSiteOrigin()): string {
  if (!pathOrUrl) return origin
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl
  return `${origin}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

export function assetUrl(pathOrUrl: string | undefined | null, assetBase: string, fallback: string) {
  if (!pathOrUrl) return fallback
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl
  return `${assetBase}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}
