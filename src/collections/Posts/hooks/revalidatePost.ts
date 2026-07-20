import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Post } from '../../../payload-types'
import { buildLocalizedPath, SITE_PATHS } from '@/config/site'
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n/locales'

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  previousDoc,
  req: { payload, context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = buildLocalizedPath(activeLocale, `${SITE_PATHS.blog}/${doc.slug}`)

      payload.logger.info(`Revalidating post at path: ${path}`)

      revalidatePath(path)
      revalidateTag('posts-sitemap', 'max')
    }

    // If the post was previously published, we need to revalidate the old path
    if (previousDoc._status === 'published' && doc._status !== 'published') {
      const oldPath = buildLocalizedPath(activeLocale, `${SITE_PATHS.blog}/${previousDoc.slug}`)

      payload.logger.info(`Revalidating old post at path: ${oldPath}`)

      revalidatePath(oldPath)
      revalidateTag('posts-sitemap', 'max')
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = ({
  doc,
  req: { context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    const path = buildLocalizedPath(activeLocale, `${SITE_PATHS.blog}/${doc?.slug}`)

    revalidatePath(path)
    revalidateTag('posts-sitemap', 'max')
  }

  return doc
}
