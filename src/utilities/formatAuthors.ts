import type { Author } from '@/payload-types'
import { DEFAULT_LOCALE, type LocaleCode } from '@/i18n/locales'

export const getAuthorDisplayName = (
  author: Pick<Author, 'name' | 'lastName'> | { name?: string | null; lastName?: string | null },
): string => {
  return [author.name, author.lastName].filter(Boolean).join(' ')
}

/**
 * Formats post authors into a prettified, locale-aware string using
 * `Intl.ListFormat` (e.g. "A and B" in English, "A y B" in Spanish).
 * @example
 * [Author1, Author2] becomes 'Author1 and Author2'
 * [Author1, Author2, Author3] becomes 'Author1, Author2, and Author3'
 */
export const formatAuthors = (
  authors: Array<Pick<Author, 'name' | 'lastName'> | { name?: string | null; lastName?: string | null }>,
  locale: LocaleCode = DEFAULT_LOCALE,
) => {
  const authorNames = authors.map(getAuthorDisplayName).filter(Boolean)

  return new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(authorNames)
}
