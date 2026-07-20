import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getServerSideURL } from '@/utilities/getURL'
import { buildLocalizedSitemapEntries } from '@/utilities/buildLocalizedSitemapEntries'

const getPostsSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL = getServerSideURL()

    const results = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      locale: 'all',
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
        meta: {
          noindex: true,
        },
      },
    })

    const dateFallback = new Date().toISOString()

    const sitemap = results.docs
      ? results.docs
          // Exclude documents the editor has marked noindex.
          .filter((post) => Boolean(post?.slug) && !post?.meta?.noindex)
          .flatMap((post) =>
            buildLocalizedSitemapEntries({
              collection: 'posts',
              siteUrl: SITE_URL,
              slugs: post.slug as unknown as Record<string, string | null | undefined>,
              lastmod: post.updatedAt || dateFallback,
            }),
          )
      : []

    return sitemap
  },
  ['posts-sitemap'],
  {
    tags: ['posts-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPostsSitemap()

  return getServerSideSitemap(sitemap)
}
