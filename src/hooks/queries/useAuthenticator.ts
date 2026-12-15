import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'
import { userSettingKeys } from './useUserSetting'

export type AuthenticatorSetup = {
  secret: string
  otpauth_url: string
}

export function useSetupAuthenticator() {
  return useMutation({
    mutationFn: async () => {
      const response = (await axios.post(Http.authenticator_setup)) as ApiResponse<AuthenticatorSetup>
      if (!response.result || !response.data?.secret) {
        throw new Error(toUserMessage(response.message, 'Could not start authenticator setup'))
      }
      return response.data
    },
  })
}

export type AuthenticatorEnableResult = {
  recovery_codes: string[]
}

export function useEnableAuthenticator() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (code: string) => {
      const response = (await axios.post(Http.authenticator_enable, {
        code,
      })) as ApiResponse<AuthenticatorEnableResult>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Invalid authenticator code'))
      }
      return response.data ?? { recovery_codes: [] }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userSettingKeys.me })
    },
  })
}

export function useDisableAuthenticator() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (code: string) => {
      const response = (await axios.post(Http.authenticator_disable, { code })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Invalid authenticator code'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userSettingKeys.me })
    },
  })
}

export function useRegenerateAuthenticatorRecovery() {
  return useMutation({
    mutationFn: async (code: string) => {
      const response = (await axios.post(Http.authenticator_recovery, {
        code,
      })) as ApiResponse<AuthenticatorEnableResult>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Invalid authenticator code'))
      }
      return response.data ?? { recovery_codes: [] }
    },
  })
}
