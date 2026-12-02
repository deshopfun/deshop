import Index from '@/components/Index'
import SeoHead from '@/components/Common/SeoHead'
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next'
import { APP_DESCRIPTION, APP_NAME, IS_DEVELOPMENT } from '@/packages/constants'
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
  jsonLd: Record<string, unknown>[]
}

export const getServerSideProps: GetServerSideProps<{ seo: SeoProps }> = async (ctx) => {
  const id = typeof ctx.params?.id === 'string' ? ctx.params.id : ''
  const origin = resolveSiteOrigin(ctx.req)
  const apiBase = IS_DEVELOPMENT ? 'http://127.0.0.1:8899/api' : 'https://api.deshop.space/api'
  const assetBase = IS_DEVELOPMENT ? 'http://127.0.0.1:8899' : 'https://api.deshop.space'
  const fallbackImage = toAbsoluteUrl('/og-default.png', origin)

  const fallback: SeoProps = {
    title: 'Story',
    description: APP_DESCRIPTION,
    image: fallbackImage,
    canonicalPath: id ? `/story/${id}` : '/story',
    jsonLd: [],
  }

  if (!id) return { props: { seo: fallback } }

  try {
    const params = new URLSearchParams({ slug: id })
    const res = await fetch(`${apiBase}/client/product-story-by-unique?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return { props: { seo: fallback } }

    const body = await res.json()
    if (!body?.result || !body.data) return { props: { seo: fallback } }

    const story = body.data
    const slug = String(story.slug || id)
    const canonicalPath = `/story/${slug}`
    const canonicalUrl = toAbsoluteUrl(canonicalPath, origin)
    const image = assetUrl(
      story.cover_image || story.cover_url || story.image,
      assetBase,
      fallbackImage
    )

    const plainBody = plainTextFromHtml(story.body_html, 300)
    const plainProduct = plainTextFromHtml(story.product_body_html, 300)
    const description =
      (typeof story.sub_title === 'string' && story.sub_title.trim()) ||
      plainBody ||
      plainProduct ||
      APP_DESCRIPTION

    const stats = story.stats || {}
    const faqs = Array.isArray(story.faqs) ? story.faqs : []

    const articleLd = stripUndefined({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: story.title,
      description: String(description).slice(0, 300),
      image,
      url: canonicalUrl,
      author: { '@type': 'Person', name: story.username || APP_NAME },
      publisher: { '@type': 'Organization', name: APP_NAME, url: origin },
      mainEntityOfPage: canonicalUrl,
      about: story.product_title
        ? stripUndefined({
            '@type': 'Product',
            name: story.product_title,
            description: (plainProduct || String(description)).slice(0, 300),
            url: toAbsoluteUrl(`/products/${story.product_slug || story.product_id}`, origin),
            brand: story.product_vendor
              ? { '@type': 'Brand', name: story.product_vendor }
              : undefined,
            aggregateRating:
              Number(stats.rating_count) > 0
                ? {
                    '@type': 'AggregateRating',
                    ratingValue: stats.rating_average || '0',
                    reviewCount: stats.rating_count,
                  }
                : undefined,
            offers: stats.starting_price
              ? {
                  '@type': 'Offer',
                  price: stats.starting_price,
                  priceCurrency: stats.currency || story.currency || 'USD',
                  availability: 'https://schema.org/InStock',
                }
              : undefined,
          })
        : undefined,
    })

    const jsonLd: Record<string, unknown>[] = [articleLd]
    if (faqs.length > 0) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f: { question?: string; answer?: string }) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      })
    }

    if (story.slug && String(story.slug) !== id) {
      return {
        redirect: {
          destination: canonicalPath,
          permanent: true,
        },
      }
    }

    return {
      props: {
        seo: {
          title: story.title || 'Story',
          description: String(description).slice(0, 160),
          image,
          canonicalPath,
          jsonLd,
        },
      },
    }
  } catch {
    return { props: { seo: fallback } }
  }
}

export default function StoryPage({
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
        type="article"
        origin={origin}
        jsonLd={seo.jsonLd}
      />
      <Index />
    </>
  )
}
