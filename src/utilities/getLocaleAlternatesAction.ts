'use server'

import { resolveLocaleAlternatesForPath } from '@/utilities/getLocalizedDocumentPaths'
import type { LocaleCode } from '@/i18n/locales'

export type LocaleAlternates = Partial<Record<LocaleCode, string>> | 'all'

/** Resolve real locale translations for an unprefixed path (language switcher). */
export async function getLocaleAlternatesAction(
  unprefixedPath: string,
): Promise<LocaleAlternates> {
  return resolveLocaleAlternatesForPath(unprefixedPath)
}
