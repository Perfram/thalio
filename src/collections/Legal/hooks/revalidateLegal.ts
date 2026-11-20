import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Legal } from '../../../payload-types'
import { buildLocalizedPath, getDocumentPath, SITE_PATHS } from '@/config/site'
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n/locales'

export const revalidateLegal: CollectionAfterChangeHook<Legal> = ({
  doc,
  previousDoc,
  req: { payload, context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = buildLocalizedPath(activeLocale, getDocumentPath('legal', doc.slug))

      payload.logger.info(`Revalidating legal page at path: ${path}`)

      revalidatePath(path)
      revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.legal))
      revalidateTag('legal-sitemap', 'max')
    }

    if (previousDoc._status === 'published' && doc._status !== 'published') {
      const oldPath = buildLocalizedPath(activeLocale, getDocumentPath('legal', previousDoc.slug))

      payload.logger.info(`Revalidating old legal page at path: ${oldPath}`)

      revalidatePath(oldPath)
      revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.legal))
      revalidateTag('legal-sitemap', 'max')
    }

    if (
      previousDoc?._status === 'published' &&
      doc._status === 'published' &&
      previousDoc.slug &&
      previousDoc.slug !== doc.slug
    ) {
      revalidatePath(buildLocalizedPath(activeLocale, getDocumentPath('legal', previousDoc.slug)))
      revalidateTag('legal-sitemap', 'max')
    }
  }

  return doc
}

export const revalidateLegalDelete: CollectionAfterDeleteHook<Legal> = ({
  doc,
  req: { context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    revalidatePath(buildLocalizedPath(activeLocale, getDocumentPath('legal', doc?.slug)))
    revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.legal))
    revalidateTag('legal-sitemap', 'max')
  }

  return doc
}
