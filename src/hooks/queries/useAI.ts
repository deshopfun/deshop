import { useMutation, useQuery } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type { ProductType } from '@/utils/types'
import { toUserMessage } from '@/utils/http/toUserMessage'

export type AIMeta = {
  available: boolean
  mode: 'llm' | 'fallback' | 'disabled' | string
  message?: string
}

async function postAI<T>(url: string, body?: unknown): Promise<T> {
  const response = (await axios.post(url, body ?? {})) as ApiResponse<T>
  if (!response.result) {
    throw new Error(toUserMessage(response.message, 'AI request failed'))
  }
  return response.data
}

async function getAI<T>(url: string, params?: Record<string, string | number>): Promise<T> {
  const response = (await axios.get(url, { params })) as ApiResponse<T>
  if (!response.result) {
    throw new Error(toUserMessage(response.message, 'AI request failed'))
  }
  return response.data
}

export type AICompareInsight = AIMeta & {
  summary: string
  best_for: string[]
  watch_outs: string[]
  verdict: string
  product_type: string
}

export function useAICompareInsight() {
  return useMutation({
    mutationFn: (payload: { product_type?: string; slugs?: string[] }) =>
      postAI<AICompareInsight>(Http.ai_compare_insight, payload),
  })
}

export type AIListingDraft = AIMeta & {
  title: string
  slug_hint: string
  vendor: string
  product_type: string
  tags: string
  body_html: string
  highlights: { title: string; description: string }[]
  specs: { label: string; value: string }[]
  faqs: { question: string; answer: string }[]
  plan_caption: string
}

export function useAIListingDraft() {
  return useMutation({
    mutationFn: (payload: {
      brief: string
      product_type?: string
      is_promote?: boolean
      website?: string
    }) => postAI<AIListingDraft>(Http.ai_listing_draft, payload),
  })
}

export type AIUpdatesDigest = AIMeta & {
  digest: string
  items: {
    update_id: number
    product_slug: string
    product_title: string
    headline: string
  }[]
}

export function useAIUpdatesDigest(limit = 8, enabled = true) {
  return useQuery({
    queryKey: ['ai', 'updates-digest', limit],
    enabled,
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      try {
        return await getAI<AIUpdatesDigest>(Http.ai_updates_digest, { limit })
      } catch {
        // Soft-fail: homepage updates rail still works without AI digest
        return {
          available: false,
          mode: 'disabled',
          message: 'AI digest unavailable',
          digest: '',
          items: [],
        } satisfies AIUpdatesDigest
      }
    },
  })
}

export function useAIUpdateRewrite() {
  return useMutation({
    mutationFn: (raw_text: string) =>
      postAI<AIMeta & { title: string; summary: string }>(Http.ai_update_rewrite, { raw_text }),
  })
}

export function useAISemanticSearch() {
  return useMutation({
    mutationFn: (payload: { q: string; limit?: number }) =>
      postAI<AIMeta & { query: string; products: ProductType[] }>(Http.ai_semantic_search, payload),
  })
}

export function useAIRiskBlurb(productId?: number, enabled = true) {
  return useQuery({
    queryKey: ['ai', 'risk-blurb', productId],
    enabled: enabled && !!productId,
    staleTime: 120_000,
    retry: false,
    queryFn: async () => {
      try {
        return await getAI<AIMeta & { blurb: string }>(Http.ai_risk_blurb, {
          product_id: productId!,
        })
      } catch {
        return {
          available: false,
          mode: 'disabled',
          blurb: '',
          message: 'AI risk blurb unavailable',
        }
      }
    },
  })
}

export type AIProductSummary = AIMeta & {
  overview: string
  pros: string[]
  cons: string[]
  value_note: string
  best_for: string
}

export function useAIProductSummary(productId?: number, enabled = true) {
  return useQuery({
    queryKey: ['ai', 'product-summary', productId],
    enabled: enabled && !!productId,
    staleTime: 180_000,
    retry: false,
    queryFn: async () => {
      try {
        return await getAI<AIProductSummary>(Http.ai_product_summary, {
          product_id: productId!,
        })
      } catch {
        return {
          available: false,
          mode: 'disabled',
          overview: '',
          pros: [],
          cons: [],
          value_note: '',
          best_for: '',
          message: 'AI product summary unavailable',
        } satisfies AIProductSummary
      }
    },
  })
}

export function useAIListingQuality() {
  return useMutation({
    mutationFn: (product_id: number) =>
      postAI<AIMeta & { score: number; gaps: string[]; actions: string[] }>(
        Http.ai_listing_quality,
        { product_id }
      ),
  })
}

export function useAIPromoteDiagnose() {
  return useMutation({
    mutationFn: (product_id: number) =>
      postAI<
        AIMeta & {
          product_id: number
          pricing_clicks: number
          website_clicks: number
          total_clicks: number
          score: number
          tips: string[]
        }
      >(Http.ai_promote_diagnose, { product_id }),
  })
}

export function useAIStoryDraft() {
  return useMutation({
    mutationFn: (payload: { product_id: number; angle?: string }) =>
      postAI<
        AIMeta & {
          title: string
          sub_title: string
          slug_hint: string
          body_html: string
          cover_image_caption: string
        }
      >(Http.ai_story_draft, payload),
  })
}

export function useAIOrderHelp() {
  return useMutation({
    mutationFn: (payload: { order_id: string; question?: string }) =>
      postAI<AIMeta & { answer: string; next_steps: string[] }>(Http.ai_order_help, payload),
  })
}

export function useAISupportDraft() {
  return useMutation({
    mutationFn: (payload: { context: string; tone?: string }) =>
      postAI<AIMeta & { reply: string }>(Http.ai_support_draft, payload),
  })
}

export function useAIPricingCheck() {
  return useMutation({
    mutationFn: (payload: {
      caption?: string
      body?: string
      is_promote?: boolean
      product_type?: string
    }) =>
      postAI<AIMeta & { warnings: string[]; ok: boolean }>(Http.ai_pricing_check, payload),
  })
}

export function useAIAbuseScan() {
  return useMutation({
    mutationFn: (payload: {
      title?: string
      body?: string
      tags?: string
      product_type?: string
      exclude_slug?: string
    }) =>
      postAI<AIMeta & { risk: string; flags: string[]; duplicate_slugs: string[] }>(
        Http.ai_abuse_scan,
        payload
      ),
  })
}

export function useAIClassify() {
  return useMutation({
    mutationFn: (payload: { title?: string; description?: string; tags?: string }) =>
      postAI<AIMeta & { product_type: string; tags: string[]; confidence: string }>(
        Http.ai_classify,
        payload
      ),
  })
}
