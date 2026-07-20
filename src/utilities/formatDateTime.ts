import { DEFAULT_LOCALE, type LocaleCode } from '@/i18n/locales'

/**
 * Format a date using the given locale's conventions (e.g. `MM/DD/YYYY` for
 * `en`, `DD/MM/YYYY` for `es`) instead of a single hardcoded format.
 */
export const formatDateTime = (
  timestamp: string,
  locale: LocaleCode = DEFAULT_LOCALE,
): string => {
  const date = timestamp ? new Date(timestamp) : new Date()

  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}
