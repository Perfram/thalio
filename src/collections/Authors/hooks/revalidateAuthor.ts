import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Author } from '../../../payload-types'
import { buildLocalizedPath, SITE_PATHS } from '@/config/site'
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n/locales'

export const revalidateAuthor: CollectionAfterChangeHook<Author> = ({
  doc,
  previousDoc,
  req: { payload, context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    const path = buildLocalizedPath(activeLocale, `${SITE_PATHS.authors}/${doc.slug}`)

    payload.logger.info(`Revalidating author at path: ${path}`)

    revalidatePath(path)
    revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.authors))
    revalidateTag('authors-sitemap', 'max')

    // If the slug changed, revalidate the old path too.
    if (previousDoc?.slug && previousDoc.slug !== doc.slug) {
      revalidatePath(buildLocalizedPath(activeLocale, `${SITE_PATHS.authors}/${previousDoc.slug}`))
    }
  }

  return doc
}

export const revalidateAuthorDelete: CollectionAfterDeleteHook<Author> = ({
  doc,
  req: { context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    revalidatePath(buildLocalizedPath(activeLocale, `${SITE_PATHS.authors}/${doc?.slug}`))
    revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.authors))
    revalidateTag('authors-sitemap', 'max')
  }

  return doc
}
