import type { ApiResponse } from '@/utils/http/types'
import { getErrorMessage } from '@/utils/http/toUserMessage'

/** Server-only GET against a full Http.* absolute URL (no browser axios / window). */
export async function serverGetUrl<T>(
  absoluteUrl: string,
  params?: Record<string, string | number | undefined>
): Promise<ApiResponse<T>> {
  const target = new URL(absoluteUrl)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) target.searchParams.set(key, String(value))
    }
  }

  try {
    const res = await fetch(target.toString(), {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      return {
        result: false,
        message:
          res.status === 404
            ? "We couldn't find what you're looking for."
            : res.status >= 500
              ? 'Something went wrong on our side. Please try again.'
              : 'Something went wrong. Please try again.',
      }
    }
    return (await res.json()) as ApiResponse<T>
  } catch (e) {
    return {
      result: false,
      message: getErrorMessage(e, "Couldn't reach the server. Check your connection and try again."),
    }
  }
}
