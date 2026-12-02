import Index from '@/components/Index'
import SeoHead from '@/components/Common/SeoHead'
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next'
import { APP_DESCRIPTION, IS_DEVELOPMENT } from '@/packages/constants'
import {
  assetUrl,
  plainTextFromHtml,
  resolveSiteOrigin,
  stripUndefined,
  toAbsoluteUrl,
} from '@/utils/seo'

type SeoProps = {
  title: string
  description: string
  image: string
  canonicalPath: string
  jsonLd: Record<string, unknown> | null
}

export const getServerSideProps: GetServerSideProps<{ seo: SeoProps }> = async (ctx) => {
  const id = typeof ctx.params?.id === 'string' ? ctx.params.id : ''
  const origin = resolveSiteOrigin(ctx.req)
  const apiBase = IS_DEVELOPMENT ? 'http://127.0.0.1:8899/api' : 'https://api.deshop.space/api'
  const assetBase = IS_DEVELOPMENT ? 'http://127.0.0.1:8899' : 'https://api.deshop.space'
  const fallbackImage = toAbsoluteUrl('/og-default.png', origin)

  const fallback: SeoProps = {
    title: 'Product',
    description: APP_DESCRIPTION,
    image: fallbackImage,
    canonicalPath: id ? `/products/${id}` : '/products',
    jsonLd: null,
  }

  if (!id) return { props: { seo: fallback } }

  try {
    const isNumericId = /^\d+$/.test(id)
    const params = new URLSearchParams(isNumericId ? { product_id: id } : { slug: id })
    const res = await fetch(`${apiBase}/client/product-by-unique?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return { props: { seo: fallback } }

    const body = await res.json()
    if (!body?.result || !body.data) return { props: { seo: fallback } }

    const product = body.data
    const slug = String(product.slug || product.product_id || id)
    const canonicalPath = `/products/${slug}`
    const image = assetUrl(product.images?.[0]?.src, assetBase, fallbackImage)
    const description = plainTextFromHtml(product.body_html, 160) || APP_DESCRIPTION
    const variant = product.variants?.[0]

    const seo: SeoProps = {
      title: product.title || 'Product',
      description,
      image,
      canonicalPath,
      jsonLd: stripUndefined({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: plainTextFromHtml(product.body_html, 300) || description,
        image,
        sku: String(product.product_id ?? id),
        url: toAbsoluteUrl(canonicalPath, origin),
        brand: product.vendor ? { '@type': 'Brand', name: product.vendor } : undefined,
        offers: variant
          ? {
              '@type': 'Offer',
              priceCurrency: product.currency || 'USD',
              price: variant.price ?? null,
              availability:
                Number(variant.inventory_quantity) > 0
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              url: toAbsoluteUrl(canonicalPath, origin),
            }
          : undefined,
      }),
    }

    // Prefer the canonical slug URL when the request used a numeric id.
    if (isNumericId && product.slug && String(product.slug) !== id) {
      return {
        redirect: {
          destination: canonicalPath,
          permanent: true,
        },
      }
    }

    return { props: { seo } }
  } catch {
    return { props: { seo: fallback } }
  }
}

export default function ProductPage({
  seo,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const origin = resolveSiteOrigin()

  return (
    <>
      <SeoHead
        title={seo.title}
        description={seo.description}
        image={seo.image}
        canonicalPath={seo.canonicalPath}
        type="product"
        origin={origin}
        jsonLd={seo.jsonLd}
      />
      <Index />
    </>
  )
}
