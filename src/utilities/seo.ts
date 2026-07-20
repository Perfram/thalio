import type { Metadata } from 'next'

/**
 * Convert an html `lang` value (BCP-47, hyphenated) into an Open Graph
 * `og:locale` value (underscored). When only a language is provided, map it to
 * a sensible default region so crawlers get a fully-qualified locale.
 *
 * Examples: 'en' -> 'en_US', 'en-GB' -> 'en_GB', 'pt-BR' -> 'pt_BR', 'fr' -> 'fr_FR'
 */
export function langToOgLocale(language?: string | null): string {
  if (!language) return 'en_US'

  const [langPart, regionPart] = language.split('-')

  if (regionPart) {
    return `${langPart.toLowerCase()}_${regionPart.toUpperCase()}`
  }

  // No region supplied — fall back to a common default region per language.
  const defaultRegions: Record<string, string> = {
    en: 'US',
    ar: 'AR',
    cs: 'CZ',
    da: 'DK',
    nl: 'NL',
    fi: 'FI',
    fr: 'FR',
    de: 'DE',
    el: 'GR',
    he: 'IL',
    hu: 'HU',
    id: 'ID',
    it: 'IT',
    ja: 'JP',
    ko: 'KR',
    ms: 'MY',
    no: 'NO',
    pl: 'PL',
    ro: 'RO',
    ru: 'RU',
    es: 'ES',
    sv: 'SE',
    th: 'TH',
    tr: 'TR',
    uk: 'UA',
    vi: 'VN',
  }

  const lower = langPart.toLowerCase()
  const region = defaultRegions[lower]
  return region ? `${lower}_${region}` : lower
}

type BuildRobotsOptions = {
  noindex?: boolean
  nofollow?: boolean
}

/**
 * Build a Next.js `robots` metadata object.
 * `noindex` and `nofollow` are independent — one does not imply the other.
 * Indexable pages also allow full Google preview snippets.
 */
export function buildRobots({
  noindex = false,
  nofollow = false,
}: BuildRobotsOptions = {}): Metadata['robots'] {
  if (noindex) {
    return {
      index: false,
      follow: !nofollow,
    }
  }

  return {
    index: true,
    follow: !nofollow,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  }
}
