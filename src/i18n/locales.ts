/**
 * Single source of truth for the site's supported locales.
 *
 * Both Payload's `localization` config (`src/payload.config.ts`) and the
 * `next-intl` routing config (`src/i18n/routing.ts`) import from here, so
 * adding a new locale (e.g. Catalan) is a one-line change to `SUPPORTED_LOCALES`
 * plus a new `messages/<code>.json` catalog — no other file needs to know
 * about the full locale list.
 */

export const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
] as const

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]['code']

export const LOCALE_CODES = SUPPORTED_LOCALES.map((locale) => locale.code) as LocaleCode[]

export const DEFAULT_LOCALE: LocaleCode = 'en'

export function isSupportedLocale(value: string | null | undefined): value is LocaleCode {
  return LOCALE_CODES.includes(value as LocaleCode)
}
