import { useQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { toUserMessage } from '@/utils/http/toUserMessage'
import type { StoreCollection } from './usePromote'

export type StoreCollectionProduct = {
  product_id: number
  slug: string
  title: string
  image_src?: string
}

export type StoreCollectionDetail = {
  username: string
  uuid: string
  collection: StoreCollection
  products: StoreCollectionProduct[]
}

export const storeCollectionKeys = {
  bySlug: (username: string, slug: string) =>
    ['store-collection', username, slug] as const,
}

export function useStoreCollectionBySlug(username: string, slug: string, enabled = true) {
  return useQuery({
    queryKey: storeCollectionKeys.bySlug(username, slug),
    enabled: enabled && !!username && !!slug,
    queryFn: async () => {
      const response = (await axios.get(Http.store_collection, {
        params: { username, slug },
      })) as ApiResponse<StoreCollectionDetail>
      if (!response.result || !response.data?.collection) {
        throw new Error(toUserMessage(response.message, 'Collection not found'))
      }
      return response.data
    },
  })
}
