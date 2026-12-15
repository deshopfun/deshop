import { Http } from '@/utils/http/http'
import { serverGetUrl } from '@/utils/http/serverFetch'
import { resolveSiteOrigin } from '@/utils/seo'
import { ProductStoryType, ProductType } from '@/utils/types'
import type { GetServerSideProps } from 'next'

async function getProducts(): Promise<ProductType[]> {
  const response = await serverGetUrl<ProductType[]>(Http.product_list, { limit: 5000 })
  return response.result ? response.data || [] : []
}

async function getStories(): Promise<ProductStoryType[]> {
  const response = await serverGetUrl<ProductStoryType[]>(Http.product_story_list, { limit: 5000 })
  return response.result ? response.data || [] : []
}

function escapeXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toLastmod(value?: string | number | null): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const date = new Date(typeof value === 'number' && value < 1e12 ? value * 1000 : value)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString()
}

interface SitemapUrl {
  loc: string
  lastmod?: string
  changefreq: string
  priority: string
}

function pushUnique(list: SitemapUrl[], seen: Set<string>, entry: SitemapUrl) {
  if (!entry.loc || seen.has(entry.loc)) return
  seen.add(entry.loc)
  list.push(entry)
}

export const getServerSideProps: GetServerSideProps = async ({ res, req }) => {
  const origin = resolveSiteOrigin(req)
  const now = new Date().toISOString()
  const [products, stories] = await Promise.all([getProducts(), getStories()])

  const seen = new Set<string>()
  const all: SitemapUrl[] = []

  const staticUrls: SitemapUrl[] = [
    { loc: origin, changefreq: 'daily', priority: '1.0', lastmod: now },
    { loc: `${origin}/explore`, changefreq: 'daily', priority: '0.9', lastmod: now },
    { loc: `${origin}/search`, changefreq: 'daily', priority: '0.7', lastmod: now },
    { loc: `${origin}/live`, changefreq: 'hourly', priority: '0.5', lastmod: now },
    { loc: `${origin}/blockchain`, changefreq: 'hourly', priority: '0.6', lastmod: now },
    { loc: `${origin}/compare/payments`, changefreq: 'weekly', priority: '0.6', lastmod: now },
    { loc: `${origin}/compare/open-source`, changefreq: 'weekly', priority: '0.6', lastmod: now },
    { loc: `${origin}/support`, changefreq: 'monthly', priority: '0.5', lastmod: now },
    { loc: `${origin}/docs/fees`, changefreq: 'monthly', priority: '0.4', lastmod: now },
    { loc: `${origin}/docs/referral`, changefreq: 'monthly', priority: '0.4', lastmod: now },
    { loc: `${origin}/docs/privacy-policy`, changefreq: 'yearly', priority: '0.3', lastmod: now },
    {
      loc: `${origin}/docs/terms-and-conditions`,
      changefreq: 'yearly',
      priority: '0.3',
      lastmod: now,
    },
  ]
  for (const item of staticUrls) pushUnique(all, seen, item)

  for (const p of products) {
    const key = String(p.slug || p.product_id || '').trim()
    if (!key || key === 'undefined') continue
    pushUnique(all, seen, {
      loc: `${origin}/products/${encodeURIComponent(key)}`,
      lastmod: toLastmod(p.update_time),
      changefreq: 'weekly',
      priority: '0.8',
    })

    const username = String(p.username || '').trim()
    if (username) {
      pushUnique(all, seen, {
        loc: `${origin}/profile/${encodeURIComponent(username)}`,
        lastmod: toLastmod(p.update_time),
        changefreq: 'weekly',
        priority: '0.6',
      })
    }
  }

  for (const s of stories) {
    const key = String(s.slug || '').trim()
    if (!key || key === 'undefined') continue
    pushUnique(all, seen, {
      loc: `${origin}/story/${encodeURIComponent(key)}`,
      lastmod: toLastmod(s.update_time),
      changefreq: 'weekly',
      priority: '0.7',
    })

    const username = String(s.username || '').trim()
    if (username) {
      pushUnique(all, seen, {
        loc: `${origin}/profile/${encodeURIComponent(username)}`,
        lastmod: toLastmod(s.update_time),
        changefreq: 'weekly',
        priority: '0.6',
      })
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`

  res.setHeader('Content-Type', 'text/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=600')
  res.write(xml)
  res.end()

  return { props: {} }
}

export default function SiteMap() {
  return null
}
