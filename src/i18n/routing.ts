import { defineRouting } from 'next-intl/routing'

import { DEFAULT_LOCALE, LOCALE_CODES } from './locales'

export const routing = defineRouting({
  locales: LOCALE_CODES,
  defaultLocale: DEFAULT_LOCALE,
  // English (the default locale) has no URL prefix; every other locale
  // (e.g. Spanish) is served under its own prefix, e.g. `/es`.
  localePrefix: 'as-needed',
  // URL wins over cookie / Accept-Language. Without this, switching from
  // `/es/...` to an unprefixed English URL keeps the `es` cookie and the
  // middleware sends you right back to Spanish.
  localeDetection: false,
})
