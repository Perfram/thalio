import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getServerSideURL } from '@/utilities/getURL'
import { SITE_PATHS } from '@/config/site'
import { LOCALE_CODES } from '@/i18n/locales'
import {
  buildLocalizedSitemapEntries,
  buildLocalizedStaticSitemapEntries,
} from '@/utilities/buildLocalizedSitemapEntries'

const getAuthorsSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL = getServerSideURL()

    const results = await payload.find({
      collection: 'authors',
      overrideAccess: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      select: {
        slug: true,
        updatedAt: true,
        meta: {
          noindex: true,
        },
      },
    })

    const dateFallback = new Date().toISOString()

    // Author slugs are not localized, so every locale shares the same slug.
    const authorEntries = results.docs
      .filter((author) => Boolean(author?.slug) && !author?.meta?.noindex)
      .flatMap((author) =>
        buildLocalizedSitemapEntries({
          collection: 'authors',
          siteUrl: SITE_URL,
          slugs: Object.fromEntries(LOCALE_CODES.map((code) => [code, author.slug])),
          lastmod: author.updatedAt || dateFallback,
        }),
      )

    const sitemap = [
      ...buildLocalizedStaticSitemapEntries({
        siteUrl: SITE_URL,
        path: SITE_PATHS.authors,
        lastmod: dateFallback,
      }),
      ...authorEntries,
    ]

    return sitemap
  },
  ['authors-sitemap'],
  {
    tags: ['authors-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getAuthorsSitemap()

  return getServerSideSitemap(sitemap)
}
