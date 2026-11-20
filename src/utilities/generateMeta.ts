import type { Metadata } from 'next'

import type { Author, CaseStudy, Legal, Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'
import { getAbsoluteMediaUrl } from './getMediaUrl'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { getAuthorDisplayName } from './formatAuthors'
import { buildRobots, langToOgLocale } from './seo'
import { buildLocalizedPath } from '@/config/site'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type LocaleCode } from '@/i18n/locales'

const getImageURL = (
  image: Media | Config['db']['defaultIDType'] | null | undefined,
  fallbackUrl: string,
) => {
  const serverUrl = getServerSideURL()

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url || image.url
    return getAbsoluteMediaUrl(ogUrl, serverUrl) || fallbackUrl
  }

  return fallbackUrl
}

type ResolvedSiteSeo = {
  siteName: string
  locale: string
  twitterHandle?: string
  defaultDescription: string
  defaultOgImageUrl: string
}

/**
 * Resolve the site-wide SEO context (name, locale, default description/image,
 * twitter handle) from the SiteSettings global, with safe fallbacks if the
 * global cannot be read.
 */
const resolveSiteSeo = async (locale: LocaleCode): Promise<ResolvedSiteSeo> => {
  const serverUrl = getServerSideURL()
  const settings = await getCachedSiteSettings(locale).catch(() => null)

  const defaultOgImageUrl =
    settings?.defaultOgImage && typeof settings.defaultOgImage === 'object'
      ? getAbsoluteMediaUrl(
          settings.defaultOgImage.sizes?.og?.url || settings.defaultOgImage.url,
          serverUrl,
        ) || `${serverUrl}/website-template-OG.webp`
      : `${serverUrl}/website-template-OG.webp`

  return {
    siteName: settings?.siteName || DEFAULT_SITE_NAME,
    locale: langToOgLocale(locale),
    twitterHandle: settings?.twitterHandle || undefined,
    defaultDescription: settings?.description || '',
    defaultOgImageUrl,
  }
}

/** Document title used when meta.title is empty (page/post/case study title or author name). */
const getDocumentTitle = (
  doc: Partial<Page> | Partial<Post> | Partial<Author> | Partial<CaseStudy> | Partial<Legal> | null,
): string => {
  if (!doc) return ''
  if ('title' in doc && typeof doc.title === 'string' && doc.title) return doc.title
  if ('name' in doc) return getAuthorDisplayName(doc)
  return ''
}

/**
 * Append `| SiteName` once. Skips when the bare title is already the site name,
 * or when existing CMS data already includes the suffix (legacy generateTitle).
 */
const withSiteSuffix = (bareTitle: string, siteName: string): string => {
  if (!bareTitle) return siteName
  if (bareTitle === siteName) return siteName

  const suffix = ` | ${siteName}`
  if (bareTitle.endsWith(suffix)) return bareTitle

  return `${bareTitle}${suffix}`
}

type ComposeArgs = {
  title: string
  description: string
  canonicalUrl: string
  ogImageUrl: string
  noindex: boolean
  nofollow: boolean
  site: ResolvedSiteSeo
  languages?: Record<string, string>
}

const composeMetadata = ({
  title,
  description,
  canonicalUrl,
  ogImageUrl,
  noindex,
  nofollow,
  site,
  languages,
}: ComposeArgs): Metadata => {
  return {
    title,
    description: description || undefined,
    alternates: {
      canonical: canonicalUrl,
      ...(languages ? { languages } : {}),
    },
    robots: buildRobots({ noindex, nofollow }),
    openGraph: mergeOpenGraph({
      description,
      images: [{ url: ogImageUrl }],
      siteName: site.siteName,
      locale: site.locale,
      title,
      url: canonicalUrl,
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description: description || undefined,
      images: [ogImageUrl],
      ...(site.twitterHandle ? { site: site.twitterHandle, creator: site.twitterHandle } : {}),
    },
  }
}

/**
 * Build the `alternates.languages` hreflang map for a canonical path shared by
 * all locales (e.g. an unprefixed listing/utility route). Points every
 * supported locale — including the current one, per Google's guidance — at
 * its own localized URL, plus an `x-default` pointing at the default locale.
 */
const buildLanguageAlternates = (path: string): Record<string, string> => {
  const serverUrl = getServerSideURL()
  const languages: Record<string, string> = {}

  for (const { code } of SUPPORTED_LOCALES) {
    languages[code] = `${serverUrl}${buildLocalizedPath(code, path)}`
  }
  languages['x-default'] = `${serverUrl}${buildLocalizedPath(DEFAULT_LOCALE, path)}`

  return languages
}

/**
 * Build hreflang alternates from a per-locale path map. Locales without a real
 * translation are omitted; fewer than two locales → no `languages` map at all
 * (avoids advertising a single self-referential alternate).
 */
const buildDocumentLanguageAlternates = (
  localizedPaths: Partial<Record<LocaleCode, string>>,
): Record<string, string> | undefined => {
  const serverUrl = getServerSideURL()
  const available = SUPPORTED_LOCALES.filter(({ code }) => Boolean(localizedPaths[code]))
  if (available.length < 2) return undefined

  const languages: Record<string, string> = {}
  for (const { code } of available) {
    languages[code] = `${serverUrl}${buildLocalizedPath(code, localizedPaths[code]!)}`
  }

  const defaultPath = localizedPaths[DEFAULT_LOCALE]
  if (defaultPath) {
    languages['x-default'] = `${serverUrl}${buildLocalizedPath(DEFAULT_LOCALE, defaultPath)}`
  }

  return languages
}

/**
 * Generate metadata for a document-backed route (page, post, author, case study).
 */
export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | Partial<Author> | Partial<CaseStudy> | Partial<Legal> | null
  path: string // canonical, *unprefixed* path, e.g. '/blog/my-post' or '/'
  locale: LocaleCode
  /** Per-locale unprefixed paths for the same document, when its slug is translated. */
  localizedPaths?: Partial<Record<LocaleCode, string>>
}): Promise<Metadata> => {
  const { doc, path, locale, localizedPaths } = args

  const localizedPath = buildLocalizedPath(locale, path)
  const serverUrl = getServerSideURL()
  const canonicalUrl = `${serverUrl}${localizedPath}`
  const site = await resolveSiteSeo(locale)

  // Missing document (about to 404) — never index or advertise alternates.
  if (!doc) {
    return composeMetadata({
      title: site.siteName,
      description: site.defaultDescription,
      canonicalUrl,
      ogImageUrl: site.defaultOgImageUrl,
      noindex: true,
      nofollow: true,
      site,
    })
  }

  const ogImageUrl = getImageURL(doc.meta?.image, site.defaultOgImageUrl)
  const bareTitle = doc.meta?.title || getDocumentTitle(doc)
  const title = withSiteSuffix(bareTitle, site.siteName)
  const description = doc.meta?.description || site.defaultDescription

  const noindex = Boolean(doc.meta?.noindex)
  const nofollow = Boolean(doc.meta?.nofollow)

  const languages = localizedPaths
    ? buildDocumentLanguageAlternates(localizedPaths)
    : buildLanguageAlternates(path)

  return composeMetadata({
    title,
    description,
    canonicalUrl,
    ogImageUrl,
    noindex,
    nofollow,
    site,
    languages,
  })
}

/**
 * Generate metadata for a listing/archive route (blog index, authors index,
 * paginated listings) that isn't backed by a single SEO-enabled document.
 */
export const generateListingMeta = async (args: {
  title: string // bare title, the site name suffix is appended automatically
  description?: string
  path: string // canonical, *unprefixed* path
  locale: LocaleCode
  noindex?: boolean
  nofollow?: boolean
}): Promise<Metadata> => {
  const { locale } = args
  const localizedPath = buildLocalizedPath(locale, args.path)
  const serverUrl = getServerSideURL()
  const canonicalUrl = `${serverUrl}${localizedPath}`
  const site = await resolveSiteSeo(locale)

  const title = withSiteSuffix(args.title, site.siteName)
  const description = args.description || site.defaultDescription

  return composeMetadata({
    title,
    description,
    canonicalUrl,
    ogImageUrl: site.defaultOgImageUrl,
    noindex: Boolean(args.noindex),
    nofollow: Boolean(args.nofollow),
    site,
    languages: buildLanguageAlternates(args.path),
  })
}
