import { useMutation } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type {
  ProductFaqType,
  ProductHighlightType,
  ProductImageType,
  ProductOptionType,
  ProductSpecType,
} from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type CreateProductPayload = {
  title: string
  slug: string
  body_html: string
  product_type: string
  tags: string
  vendor?: string
  website?: string
  video?: string
  images: ProductImageType[]
  options: ProductOptionType[]
  is_promote: string
  plan_image?: string
  plan_image_caption?: string
  plan_image_website?: string
  delivery_mode?: string
  delivery_type?: string
  delivery_config?: string
  highlights?: ProductHighlightType[]
  specs?: ProductSpecType[]
  faqs?: ProductFaqType[]
}

export function useCreateProduct() {
  return useMutation({
    mutationFn: async (payload: CreateProductPayload) => {
      const response = (await axios.post(Http.product, payload)) as ApiResponse<{ slug: string }>
      if (!response.result || !response.data?.slug) {
        throw new Error(toUserMessage(response.message, 'Create failed'))
      }
      return response.data
    },
  })
}
