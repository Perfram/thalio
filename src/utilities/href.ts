import { DEFAULT_LOCALE, LOCALE_CODES, type LocaleCode } from '@/i18n/locales'

/** Absolute / protocol URLs must not get a locale prefix. */
export function isExternalHref(href: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')
}

/**
 * Split a possibly-prefixed pathname into `{ locale, path }` where `path` is
 * unprefixed. Default locale has no prefix (`/contact` → en). Used by the
 * redirects proxy and anywhere else that needs both pieces.
 */
export function parseLocalizedPath(pathname: string): { locale: LocaleCode; path: string } {
  for (const code of LOCALE_CODES) {
    if (code === DEFAULT_LOCALE) continue
    if (pathname === `/${code}`) return { locale: code, path: '/' }
    if (pathname.startsWith(`/${code}/`)) {
      return { locale: code, path: pathname.slice(`/${code}`.length) || '/' }
    }
  }
  return { locale: DEFAULT_LOCALE, path: pathname }
}

/**
 * Strip a leading non-default locale prefix (`/es/...` → `/...`) so editors who
 * paste a prefixed path into a CMS custom URL don't end up with `/es/es/...`
 * after next-intl applies the active locale.
 */
export function stripLocalePrefix(pathname: string): string {
  return parseLocalizedPath(pathname).path
}
