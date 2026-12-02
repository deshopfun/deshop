import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type BlockedUser = {
  uuid: string
  username: string
  avatar_url: string
  bio: string
}

export const blockKeys = {
  list: ['block', 'list'] as const,
}

export function useBlockedUsers(enabled = true) {
  return useQuery({
    queryKey: blockKeys.list,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.block)) as ApiResponse<BlockedUser[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load blocked users'))
      return response.data ?? []
    },
  })
}

export function useToggleBlock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (uuid: string) => {
      const response = (await axios.put(Http.block, { uuid })) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Action failed'))
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: blockKeys.list })
      void queryClient.invalidateQueries({ queryKey: ['chat'] })
    },
  })
}
