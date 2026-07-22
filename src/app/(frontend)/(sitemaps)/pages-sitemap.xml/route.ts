import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getServerSideURL } from '@/utilities/getURL'
import { SITE_PATHS, POSTS_PER_PAGE } from '@/config/site'
import {
  buildLocalizedSitemapEntries,
  buildLocalizedStaticSitemapEntries,
} from '@/utilities/buildLocalizedSitemapEntries'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL = getServerSideURL()

    const results = await payload.find({
      collection: 'pages',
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

    const { totalDocs } = await payload.count({
      collection: 'posts',
      overrideAccess: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
    })

    const totalPages = Math.ceil(totalDocs / POSTS_PER_PAGE)

    const blogIndexSitemap = buildLocalizedStaticSitemapEntries({
      siteUrl: SITE_URL,
      path: SITE_PATHS.blog,
      lastmod: dateFallback,
    })

    const blogPaginationSitemap =
      totalPages > 1
        ? Array.from({ length: totalPages - 1 }, (_, index) =>
            buildLocalizedStaticSitemapEntries({
              siteUrl: SITE_URL,
              path: `${SITE_PATHS.blog}/page/${index + 2}`,
              lastmod: dateFallback,
            }),
          ).flat()
        : []

    const defaultSitemap = [...blogIndexSitemap, ...blogPaginationSitemap]

    const sitemap = results.docs
      ? results.docs
          // Exclude documents the editor has marked noindex.
          .filter((page) => Boolean(page?.slug) && !page?.meta?.noindex)
          .flatMap((page) =>
            buildLocalizedSitemapEntries({
              collection: 'pages',
              siteUrl: SITE_URL,
              slugs: page.slug as unknown as Record<string, string | null | undefined>,
              lastmod: page.updatedAt || dateFallback,
            }),
          )
      : []

    return [...defaultSitemap, ...sitemap]
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
