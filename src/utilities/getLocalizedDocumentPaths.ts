import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import { getDocumentPath } from '@/config/site'
import { LOCALE_CODES, type LocaleCode } from '@/i18n/locales'

type RoutableCollection = 'pages' | 'posts' | 'case-studies' | 'authors' | 'legal'
const LOCALIZED_SLUG_COLLECTIONS = ['pages', 'posts', 'case-studies', 'legal'] as const

export type RouteAlternatesMap = Record<string, Partial<Record<LocaleCode, string>>>

type LocalizedSlugMap = Partial<Record<LocaleCode, string | null | undefined>>

/**
 * Returns the unprefixed public path for every locale that has a real
 * translation of this document (no Payload fallback). Locales without their
 * own slug are omitted — callers must not emit hreflang / crawlable switcher
 * links for those, or Google will follow them to 404s.
 */
export const getLocalizedDocumentPaths = cache(
  async (
    collection: Exclude<RoutableCollection, 'authors'>,
    id: number | string,
  ): Promise<Partial<Record<LocaleCode, string>>> => {
    const payload = await getPayload({ config: configPromise })

    const doc = await payload.findByID({
      collection,
      id,
      depth: 0,
      locale: 'all',
      fallbackLocale: false,
      overrideAccess: false,
      select: {
        slug: true,
      },
    })

    if (!doc) return {}

    // With `locale: 'all'`, localized fields come back as `{ en: '...', es: '...' }`.
    const slugs = doc.slug as LocalizedSlugMap | string | null | undefined
    if (!slugs || typeof slugs === 'string') return {}

    const paths: Partial<Record<LocaleCode, string>> = {}
    for (const code of LOCALE_CODES) {
      const slug = slugs[code]
      if (slug) paths[code] = getDocumentPath(collection, slug)
    }

    return paths
  },
)

/**
 * Site-wide lookup map from any unprefixed document path (e.g. `/contact` or
 * `/contacto`) to its full `{ en, es }` path map for documents translated in
 * 2+ locales. Cached via `unstable_cache` and invalidated by collection hooks
 * so `Header` + `LanguageSwitcher` stay 100% static/ISR-compatible with 0ms
 * client-side transitions.
 */
export const getCachedRouteAlternates = unstable_cache(
  async (): Promise<RouteAlternatesMap> => {
    const payload = await getPayload({ config: configPromise })
    const map: RouteAlternatesMap = {}

    const results = await Promise.all(
      LOCALIZED_SLUG_COLLECTIONS.map((collection) =>
        payload.find({
          collection,
          draft: false,
          depth: 0,
          limit: 1000,
          locale: 'all',
          fallbackLocale: false,
          overrideAccess: false,
          pagination: false,
          select: {
            slug: true,
          },
        }),
      ),
    )

    LOCALIZED_SLUG_COLLECTIONS.forEach((collection, index) => {
      const docs = results[index]?.docs ?? []

      for (const doc of docs) {
        const slugs = doc.slug as LocalizedSlugMap | string | null | undefined
        if (!slugs || typeof slugs === 'string') continue

        const docPaths: Partial<Record<LocaleCode, string>> = {}
        let count = 0

        for (const code of LOCALE_CODES) {
          const slug = slugs[code]
          if (slug) {
            docPaths[code] = getDocumentPath(collection, slug)
            count += 1
          }
        }

        if (count < 2) continue

        for (const code of LOCALE_CODES) {
          const path = docPaths[code]
          if (path) {
            map[path] = docPaths
          }
        }
      }
    })

    return map
  },
  ['route-locale-alternates'],
  {
    tags: ['pages-sitemap', 'posts-sitemap', 'case-studies-sitemap', 'legal-sitemap'],
  },
)

/**
 * Given an unprefixed pathname (e.g. `/blog/my-post`), resolve which locales
 * have a real translation. Listing/utility routes that always exist return
 * every locale. Unknown paths return only what we can prove exists.
 */
export async function resolveLocaleAlternatesForPath(
  unprefixedPath: string,
): Promise<Partial<Record<LocaleCode, string>> | 'all'> {
  if (
    unprefixedPath === '/' ||
    unprefixedPath === '/blog' ||
    unprefixedPath === '/authors' ||
    unprefixedPath === '/case-studies' ||
    unprefixedPath === '/legal' ||
    unprefixedPath === '/search' ||
    unprefixedPath.startsWith('/blog/page/') ||
    unprefixedPath.startsWith('/case-studies/page/')
  ) {
    return 'all'
  }

  const payload = await getPayload({ config: configPromise })

  const match = matchDocumentPath(unprefixedPath)
  if (!match) return 'all'

  const { collection, slug } = match

  // Authors: slug is global, profile exists in every locale.
  if (collection === 'authors') {
    return 'all'
  }

  // Find the document by the slug of *any* locale, then ask for the full
  // per-locale slug map without falling back.
  for (const locale of LOCALE_CODES) {
    const result = await payload.find({
      collection,
      depth: 0,
      limit: 1,
      locale,
      fallbackLocale: false,
      overrideAccess: false,
      pagination: false,
      where: { slug: { equals: slug } },
      select: { slug: true },
    })

    const doc = result.docs[0]
    if (!doc) continue

    return getLocalizedDocumentPaths(collection, doc.id)
  }

  // No locale owns this slug — don't invent alternate links.
  return {}
}

function matchDocumentPath(
  path: string,
): { collection: RoutableCollection; slug: string } | null {
  if (path.startsWith('/blog/')) {
    const slug = path.slice('/blog/'.length)
    if (slug && !slug.includes('/')) return { collection: 'posts', slug }
  }
  if (path.startsWith('/case-studies/')) {
    const slug = path.slice('/case-studies/'.length)
    if (slug && !slug.includes('/')) return { collection: 'case-studies', slug }
  }
  if (path.startsWith('/legal/')) {
    const slug = path.slice('/legal/'.length)
    if (slug && !slug.includes('/')) return { collection: 'legal', slug }
  }
  if (path.startsWith('/authors/')) {
    const slug = path.slice('/authors/'.length)
    if (slug && !slug.includes('/')) return { collection: 'authors', slug }
  }
  // CMS pages live at the root: `/about`, `/pricing`, etc.
  if (path.startsWith('/') && path !== '/') {
    const slug = path.slice(1)
    if (slug && !slug.includes('/')) return { collection: 'pages', slug }
  }
  return null
}
