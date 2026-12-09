import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { BrowseHistoryType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export const browseHistoryKeys = {
  list: ['browse-history', 'list'] as const,
}

export function useBrowseHistoryList(enabled = true) {
  return useQuery({
    queryKey: browseHistoryKeys.list,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.history)) as ApiResponse<BrowseHistoryType[]>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load browsing history'))
      }
      return response.data || []
    },
  })
}

export function useRecordBrowseHistory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (product_id: number) => {
      const response = (await axios.put(Http.history, { product_id })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not save browsing history'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: browseHistoryKeys.list })
    },
  })
}

export function useDeleteBrowseHistory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { product_id?: number; clear_all?: boolean }) => {
      const response = (await axios.delete(Http.history, {
        params: {
          product_id: payload.product_id,
          clear_all: payload.clear_all ? true : undefined,
        },
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Could not update browsing history'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: browseHistoryKeys.list })
    },
  })
}
