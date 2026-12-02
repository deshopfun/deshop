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
  jsonLd: Record<string, unknown> | null
}

export const getServerSideProps: GetServerSideProps<{ seo: SeoProps }> = async (ctx) => {
  const id = typeof ctx.params?.id === 'string' ? ctx.params.id : ''
  const origin = resolveSiteOrigin(ctx.req)
  const apiBase = IS_DEVELOPMENT ? 'http://127.0.0.1:8899/api' : 'https://api.deshop.space/api'
  const assetBase = IS_DEVELOPMENT ? 'http://127.0.0.1:8899' : 'https://api.deshop.space'
  const fallbackImage = toAbsoluteUrl('/og-default.png', origin)
  const canonicalPath = id ? `/profile/${id}` : '/profile'

  const fallback: SeoProps = {
    title: id ? `${id} on ${APP_NAME}` : 'Profile',
    description: APP_DESCRIPTION,
    image: fallbackImage,
    canonicalPath,
    jsonLd: null,
  }

  if (!id) return { props: { seo: fallback } }

  try {
    const params = new URLSearchParams({ username: id })
    const res = await fetch(`${apiBase}/client/user-profile-by-username?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return { props: { seo: fallback } }

    const body = await res.json()
    if (!body?.result || !body.data?.profile) return { props: { seo: fallback } }

    const profile = body.data.profile
    const stats = body.data.stats || {}
    const username = String(profile.username || id)
    const path = `/profile/${username}`
    const image = assetUrl(profile.avatar_url, assetBase, fallbackImage)
    const bio = plainTextFromHtml(profile.bio, 160)
    const productCount = Number(stats.product_count || body.data.products?.length || 0)
    const description =
      bio ||
      `${username} sells on ${APP_NAME}${productCount > 0 ? ` · ${productCount} product${productCount === 1 ? '' : 's'}` : ''}.`

    const sameAs = [
      profile.website,
      profile.x ? `https://x.com/${String(profile.x).replace(/^@/, '')}` : '',
      profile.github,
      profile.telegram ? `https://t.me/${String(profile.telegram).replace(/^@/, '')}` : '',
      profile.youtube,
      profile.linkedin,
      profile.discord,
    ].filter((v) => typeof v === 'string' && v.startsWith('http'))

    if (username !== id) {
      return {
        redirect: {
          destination: path,
          permanent: true,
        },
      }
    }

    return {
      props: {
        seo: {
          title: username,
          description: description.slice(0, 160),
          image,
          canonicalPath: path,
          jsonLd: stripUndefined({
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: username,
            description: description.slice(0, 300),
            image,
            url: toAbsoluteUrl(path, origin),
            sameAs: sameAs.length ? sameAs : undefined,
          }),
        },
      },
    }
  } catch {
    return { props: { seo: fallback } }
  }
}

export default function ProfilePage({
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
        type="profile"
        origin={origin}
        jsonLd={seo.jsonLd}
      />
      <Index />
    </>
  )
}
