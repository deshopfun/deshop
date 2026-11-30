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
  /^\/payment\/[^/]+\/?$/,
  /^\/collect\/?$/,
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

/** Prefer this over bare `/create` so guests land back after login. */
export function goCreateProduct(router: NextRouter, isLogin: boolean) {
  if (!isLogin) {
    void router.push({ pathname: '/login', query: { redirect: '/create' } })
    return
  }
  void router.push('/create')
}

export function goLogin(router: NextRouter, redirectPath?: string) {
  void router.push({
    pathname: '/login',
    query: { redirect: sanitizeRedirectPath(redirectPath || router.asPath || '/') },
  })
}
