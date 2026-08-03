import type { CollectionSlug } from 'payload'

import { DEFAULT_LOCALE, type LocaleCode } from '@/i18n/locales'

/**
 * Central template configuration.
 *
 * Per-customer URL structure, listing sizes, and well-known page paths live
 * here so a new customer can be re-pointed (e.g. `/blog` -> `/news`) by editing
 * a single file instead of hunting through components, hooks, and sitemaps.
 */

/**
 * Public URL prefix for each routable collection. An empty string means the
 * document lives at the site root (e.g. pages at `/about`).
 */
export const COLLECTION_ROUTE_PREFIXES = {
  posts: '/blog',
  pages: '',
  authors: '/authors',
  'case-studies': '/case-studies',
  legal: '/legal',
} satisfies Partial<Record<CollectionSlug, string>>

export type RoutableCollection = keyof typeof COLLECTION_ROUTE_PREFIXES

/**
 * Build the public-facing path for a document in a routable collection.
 * Use this everywhere a link to a CMS document is generated (cards, rich text,
 * redirects, SEO URLs) so route changes stay centralized.
 */
export function getDocumentPath(collection: string, slug: string | null | undefined): string {
  if (!slug) return '/'

  if (collection === 'pages') {
    return slug === 'home' ? '/' : `/${slug}`
  }

  const prefix = COLLECTION_ROUTE_PREFIXES[collection as RoutableCollection]
  return prefix ? `${prefix}/${slug}` : `/${slug}`
}

/**
 * Prepend the locale prefix to an already-built path, mirroring next-intl's
 * `localePrefix: 'as-needed'` rule (the default locale gets no prefix, every
 * other locale is prefixed, e.g. `/es`). Use this in contexts that run outside
 * a Next.js request/React tree — Payload hooks, the SEO plugin's
 * `generateURL`, `generatePreviewPath`, sitemap routes — where next-intl's
 * request-scoped navigation helpers (`src/i18n/navigation.ts`) aren't
 * available. Inside React components, prefer the locale-aware `Link` from
 * `src/i18n/navigation.ts` with the unprefixed `getDocumentPath` result
 * instead of calling this directly.
 */
export function buildLocalizedPath(locale: LocaleCode, path: string): string {
  if (locale === DEFAULT_LOCALE) return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

/** Number of posts shown per page on the blog listing and pagination. */
export const POSTS_PER_PAGE = 12

/** Number of case studies shown per page on the listing and pagination. */
export const CASE_STUDIES_PER_PAGE = 12

/**
 * Well-known content paths a customer is expected to provide as CMS pages.
 * Surfaced here so links (cookie banner, footer, etc.) never hardcode them.
 */
export const SITE_PATHS = {
  blog: COLLECTION_ROUTE_PREFIXES.posts,
  authors: COLLECTION_ROUTE_PREFIXES.authors,
  caseStudies: COLLECTION_ROUTE_PREFIXES['case-studies'],
  legal: COLLECTION_ROUTE_PREFIXES.legal,
} as const

/**
 * Fallback site name used at build time before the SiteSettings global has been
 * populated (e.g. a fresh install). SiteSettings is the runtime source of truth.
 */
export const DEFAULT_SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'My Website'
