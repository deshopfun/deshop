import { toUserMessage } from '@/utils/http/toUserMessage'

export type ApiSuccess<T> = {
  result: true
  data: T
  message?: string
}

export type ApiFailure = {
  result: false
  data?: unknown
  message?: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

export function isApiSuccess<T>(response: ApiResponse<T>): response is ApiSuccess<T> {
  return response?.result === true
}

/** Throw a user-safe Error when the API envelope says failure. */
export function assertApiOk<T>(
  response: ApiResponse<T>,
  fallback: string
): asserts response is ApiSuccess<T> {
  if (!response?.result) {
    throw new Error(toUserMessage(response?.message, fallback))
  }
}

/** Like assertApiOk, but also requires `data` and returns it. */
export function unwrapApiData<T>(response: ApiResponse<T>, fallback: string): T {
  assertApiOk(response, fallback)
  if (response.data === undefined || response.data === null) {
    throw new Error(toUserMessage(response.message, fallback))
  }
  return response.data
}
