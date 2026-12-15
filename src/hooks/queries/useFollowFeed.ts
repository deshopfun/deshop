import { useInfiniteQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import { ProductType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'
import type { ApiResponse } from '@/utils/http/types'

const PAGE_SIZE = 20

export const followFeedKeys = {
  infinite: ['follow', 'feed'] as const,
}

async function fetchFollowFeedPage(pageNum: number): Promise<ProductType[]> {
  const response = (await axios.get(Http.follow_feed, {
    params: {
      limit: PAGE_SIZE,
      offset: (pageNum - 1) * PAGE_SIZE,
    },
  })) as ApiResponse<ProductType[]>
  if (!response.result) {
    throw new Error(toUserMessage(response.message, 'Failed to load following feed'))
  }
  return response.data ?? []
}

export function useFollowFeedInfinite(enabled = true) {
  return useInfiniteQuery({
    queryKey: followFeedKeys.infinite,
    enabled,
    queryFn: ({ pageParam }) => fetchFollowFeedPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.length >= PAGE_SIZE ? lastPageParam + 1 : undefined,
  })
}
