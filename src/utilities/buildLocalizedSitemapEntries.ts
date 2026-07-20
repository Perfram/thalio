import { buildLocalizedPath, getDocumentPath } from '@/config/site'
import { SUPPORTED_LOCALES, type LocaleCode } from '@/i18n/locales'

type LocalizedSlugs = Partial<Record<LocaleCode, string | null | undefined>>

type SitemapEntry = {
  loc: string
  lastmod: string
  alternateRefs: Array<{ href: string; hreflang: string }>
}

/**
 * Builds one sitemap `<url>` entry per available locale for a single document,
 * each carrying `hreflang` alternates pointing at every other locale's version
 * of the same document. Locales the document isn't translated into yet are
 * skipped (both for their own entry and as an alternate).
 */
export function buildLocalizedSitemapEntries({
  collection,
  siteUrl,
  slugs,
  lastmod,
}: {
  collection: string
  siteUrl: string
  slugs: LocalizedSlugs
  lastmod: string
}): SitemapEntry[] {
  const availableLocales = SUPPORTED_LOCALES.filter(({ code }) => Boolean(slugs[code]))
  if (availableLocales.length === 0) return []

  const localizedUrl = (locale: LocaleCode) =>
    `${siteUrl}${buildLocalizedPath(locale, getDocumentPath(collection, slugs[locale]))}`

  const alternateRefs = availableLocales.map(({ code }) => ({
    href: localizedUrl(code),
    hreflang: code,
  }))

  return availableLocales.map(({ code }) => ({
    loc: localizedUrl(code),
    lastmod,
    alternateRefs,
  }))
}

/** Same as above, but for a static (non-CMS) path that exists in every locale (e.g. a listing index). */
export function buildLocalizedStaticSitemapEntries({
  siteUrl,
  path,
  lastmod,
}: {
  siteUrl: string
  path: string
  lastmod: string
}): SitemapEntry[] {
  const localizedUrl = (locale: LocaleCode) => `${siteUrl}${buildLocalizedPath(locale, path)}`

  const alternateRefs = SUPPORTED_LOCALES.map(({ code }) => ({
    href: localizedUrl(code),
    hreflang: code,
  }))

  return SUPPORTED_LOCALES.map(({ code }) => ({
    loc: localizedUrl(code),
    lastmod,
    alternateRefs,
  }))
}
