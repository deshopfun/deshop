/** Build channel share intents. Discord has no public share URL — copy only. */

export function shareTextForProduct(title: string, url: string): string {
  const t = title.trim() || 'this listing'
  return `Check out ${t} on DeShop\n${url}`
}

export function twitterIntentUrl(text: string, url: string): string {
  const u = new URL('https://twitter.com/intent/tweet')
  u.searchParams.set('text', text)
  u.searchParams.set('url', url)
  return u.toString()
}

export function telegramIntentUrl(text: string, url: string): string {
  const u = new URL('https://t.me/share/url')
  u.searchParams.set('url', url)
  u.searchParams.set('text', text)
  return u.toString()
}

export function openShareIntent(href: string): void {
  if (typeof window === 'undefined') return
  window.open(href, '_blank', 'noopener,noreferrer')
}
