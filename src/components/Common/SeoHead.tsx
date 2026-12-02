import Head from 'next/head'
import { APP_NAME } from '@/packages/constants'
import { safeJsonLd, toAbsoluteUrl } from '@/utils/seo'

type SeoHeadProps = {
  title: string
  description: string
  canonicalPath: string
  image: string
  type?: 'website' | 'article' | 'product' | 'profile'
  origin: string
  noIndex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[] | null
}

const SeoHead = ({
  title,
  description,
  canonicalPath,
  image,
  type = 'website',
  origin,
  noIndex = false,
  jsonLd,
}: SeoHeadProps) => {
  const fullTitle = title.includes(APP_NAME) ? title : `${title} | ${APP_NAME}`
  const canonicalUrl = toAbsoluteUrl(canonicalPath, origin)
  const imageUrl = toAbsoluteUrl(image, origin)
  const nodes = Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : []

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={APP_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />

      {nodes.map((node, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(node) }}
        />
      ))}
    </Head>
  )
}

export default SeoHead
