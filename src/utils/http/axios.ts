import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { useUserPresistStore } from '@/lib'
import {
  GENERIC_ERROR,
  NETWORK_ERROR,
  SESSION_EXPIRED,
  toUserMessage,
} from '@/utils/http/toUserMessage'

type AppAxios = AxiosInstance & {
  isCancel: typeof axios.isCancel
}

/** App API client — do not use bare `axios` in feature code. */
const api = axios.create() as AppAxios
api.isCancel = axios.isCancel

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers.set(
      'Content-Type',
      config.headers.get('Content-Type') ?? 'application/json; charset=utf-8'
    )
    config.headers.set('Accept', config.headers.get('Accept') ?? 'application/json')

    // Read store per-request so rehydrated / post-login auth is always current.
    const auth = useUserPresistStore.getState().getAuth()
    if (auth) config.headers.set('Authorization', auth)

    config.timeout = 100_000

    return config
  },
  (error: AxiosError) => Promise.reject(new Error(toUserMessage(error, NETWORK_ERROR)))
)

api.interceptors.response.use(
  (response: AxiosResponse) => {
    if (response.status === 200) return Promise.resolve(response.data)
    return Promise.reject(new Error(toUserMessage(undefined, GENERIC_ERROR)))
  },
  (error: AxiosError) => {
    const status = error.response?.status
    if (status === 401) {
      // Clear stale session only. Protected routes re-render the in-app auth gate.
      useUserPresistStore.getState().resetUser()
    }

    const body = error.response?.data as { message?: string } | string | undefined
    const bodyMessage =
      typeof body === 'string'
        ? body
        : body && typeof body === 'object'
          ? body.message
          : undefined

    const fallback =
      !error.response
        ? NETWORK_ERROR
        : status === 401
          ? SESSION_EXPIRED
          : status && status >= 500
            ? 'Something went wrong on our side. Please try again.'
            : GENERIC_ERROR

    return Promise.reject(new Error(toUserMessage(bodyMessage || error.message, fallback)))
  }
)

export const isCancel = axios.isCancel
export default api
