import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { CaseStudy } from '../../../payload-types'
import { buildLocalizedPath, SITE_PATHS } from '@/config/site'
import { DEFAULT_LOCALE, isSupportedLocale } from '@/i18n/locales'

export const revalidateCaseStudy: CollectionAfterChangeHook<CaseStudy> = ({
  doc,
  previousDoc,
  req: { payload, context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = buildLocalizedPath(activeLocale, `${SITE_PATHS.caseStudies}/${doc.slug}`)

      payload.logger.info(`Revalidating case study at path: ${path}`)

      revalidatePath(path)
      revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.caseStudies))
      revalidateTag('case-studies-sitemap', 'max')
    }

    // If the case study was previously published, revalidate the old path
    if (previousDoc._status === 'published' && doc._status !== 'published') {
      const oldPath = buildLocalizedPath(
        activeLocale,
        `${SITE_PATHS.caseStudies}/${previousDoc.slug}`,
      )

      payload.logger.info(`Revalidating old case study at path: ${oldPath}`)

      revalidatePath(oldPath)
      revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.caseStudies))
      revalidateTag('case-studies-sitemap', 'max')
    }

    // If the slug changed while published, revalidate the old slug path too
    if (
      previousDoc?._status === 'published' &&
      doc._status === 'published' &&
      previousDoc.slug &&
      previousDoc.slug !== doc.slug
    ) {
      revalidatePath(
        buildLocalizedPath(activeLocale, `${SITE_PATHS.caseStudies}/${previousDoc.slug}`),
      )
    }
  }

  return doc
}

export const revalidateCaseStudyDelete: CollectionAfterDeleteHook<CaseStudy> = ({
  doc,
  req: { context, locale },
}) => {
  const activeLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE

  if (!context.disableRevalidate) {
    revalidatePath(buildLocalizedPath(activeLocale, `${SITE_PATHS.caseStudies}/${doc?.slug}`))
    revalidatePath(buildLocalizedPath(activeLocale, SITE_PATHS.caseStudies))
    revalidateTag('case-studies-sitemap', 'max')
  }

  return doc
}
