import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getServerSideURL } from '@/utilities/getURL'
import { SITE_PATHS } from '@/config/site'
import {
  buildLocalizedSitemapEntries,
  buildLocalizedStaticSitemapEntries,
} from '@/utilities/buildLocalizedSitemapEntries'

const getCaseStudiesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL = getServerSideURL()

    const results = await payload.find({
      collection: 'case-studies',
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

    const caseStudyEntries = results.docs
      ? results.docs
          // Exclude documents the editor has marked noindex.
          .filter((doc) => Boolean(doc?.slug) && !doc?.meta?.noindex)
          .flatMap((doc) =>
            buildLocalizedSitemapEntries({
              collection: 'case-studies',
              siteUrl: SITE_URL,
              slugs: doc.slug as unknown as Record<string, string | null | undefined>,
              lastmod: doc.updatedAt || dateFallback,
            }),
          )
      : []

    const sitemap = [
      ...buildLocalizedStaticSitemapEntries({
        siteUrl: SITE_URL,
        path: SITE_PATHS.caseStudies,
        lastmod: dateFallback,
      }),
      ...caseStudyEntries,
    ]

    return sitemap
  },
  ['case-studies-sitemap'],
  {
    tags: ['case-studies-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getCaseStudiesSitemap()

  return getServerSideSitemap(sitemap)
}
