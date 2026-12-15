const REF_KEY = 'deshop_ref'

/** Capture ?ref= from the current URL into sessionStorage. */
export function captureReferralFromQuery(ref: unknown): void {
  if (typeof window === 'undefined') return
  const value = Array.isArray(ref) ? ref[0] : ref
  if (typeof value !== 'string') return
  const code = value.trim()
  if (!code || code.length > 64) return
  try {
    sessionStorage.setItem(REF_KEY, code)
  } catch {
    /* ignore quota / private mode */
  }
}

export function getStoredReferral(): string {
  if (typeof window === 'undefined') return ''
  try {
    return (sessionStorage.getItem(REF_KEY) || '').trim()
  } catch {
    return ''
  }
}

/** Append ?ref= for share links when a code is known. */
export function withReferralParam(pathOrUrl: string, ref = getStoredReferral()): string {
  const code = ref.trim()
  if (!code) return pathOrUrl
  try {
    const base =
      typeof window !== 'undefined' ? window.location.origin : 'https://deshop.local'
    const u = new URL(pathOrUrl, base)
    if (!u.searchParams.get('ref')) {
      u.searchParams.set('ref', code)
    }
    // Keep relative paths relative when input was relative.
    if (pathOrUrl.startsWith('/')) {
      return `${u.pathname}${u.search}${u.hash}`
    }
    return u.toString()
  } catch {
    const join = pathOrUrl.includes('?') ? '&' : '?'
    return `${pathOrUrl}${join}ref=${encodeURIComponent(code)}`
  }
}
