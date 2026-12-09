import type { NextRouter } from 'next/router'

/**
 * Pathnames that must be authenticated (mirrors Routes.tsx `needLogin: true`).
 * Uses real browser pathnames (`/checkout/abc`), not Next pattern paths.
 */
const LOGIN_REQUIRED_PATTERNS: RegExp[] = [
  /^\/notification\/?$/,
  /^\/chat\/?$/,
  /^\/create\/?$/,
  /^\/checkout(\/.*)?$/,
  // /payment/:id is public — shared links can be paid by anyone; method switch is gated in UI.
  /^\/collect\/?$/,
  /^\/history\/?$/,
  /^\/manage(\/.*)?$/,
  /^\/report\/products\/[^/]+\/?$/,
]

/** Cart is intentionally public — local cart works for guests; login at checkout. */
export function isLoginRequiredPath(pathname: string): boolean {
  const path = pathname.split('?')[0] || '/'
  return LOGIN_REQUIRED_PATTERNS.some((re) => re.test(path))
}

export function sanitizeRedirectPath(redirectPath: string): string {
  return redirectPath.startsWith('/') && !redirectPath.startsWith('//') ? redirectPath : '/'
}

export function loginUrlWithRedirect(redirectPath: string): string {
  return `/login?redirect=${encodeURIComponent(sanitizeRedirectPath(redirectPath))}`
}

export function registerUrlWithRedirect(redirectPath: string): string {
  return `/register?redirect=${encodeURIComponent(sanitizeRedirectPath(redirectPath))}`
}

/**
 * Navigate to a protected destination. Guests stay on that URL and see the
 * in-app auth gate instead of being hard-bounced to /login.
 */
export function goProtected(router: NextRouter, path: string) {
  void router.push(sanitizeRedirectPath(path))
}

/** Prefer this over bare `/create` so guests land on the create gate. */
export function goCreateProduct(router: NextRouter, _isLogin?: boolean) {
  goProtected(router, '/create')
}

/** Explicit “Sign in” actions (header button, auth gate CTA). */
export function goLogin(router: NextRouter, redirectPath?: string) {
  void router.push({
    pathname: '/login',
    query: { redirect: sanitizeRedirectPath(redirectPath || router.asPath || '/') },
  })
}
