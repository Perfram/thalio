import type { Config } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import type { LocaleCode } from '@/i18n/locales'

type Collection = keyof Config['collections']

async function getDocument(collection: Collection, slug: string, locale: LocaleCode, depth = 0) {
  const payload = await getPayload({ config: configPromise })

  const page = await payload.find({
    collection,
    depth,
    locale,
    fallbackLocale: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return page.docs[0]
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the
 * collection/slug/locale combination. `locale` is included in both the key and
 * the tag so EN/ES lookups never share (or overwrite) each other's cache entry.
 */
export const getCachedDocument = (collection: Collection, slug: string, locale: LocaleCode) =>
  unstable_cache(async () => getDocument(collection, slug, locale), [collection, slug, locale], {
    tags: [`${collection}_${slug}_${locale}`],
  })

async function getDocumentById(
  collection: Collection,
  id: string | number,
  locale: LocaleCode,
  depth = 0,
) {
  const payload = await getPayload({ config: configPromise })

  return payload.findByID({
    collection,
    id,
    depth,
    locale,
    fallbackLocale: false,
    overrideAccess: true,
  })
}

/**
 * Returns a cached lookup for a document by ID. Used for redirect targets stored
 * as relationship references (which resolve to an ID, not a slug).
 */
export const getCachedDocumentById = (
  collection: Collection,
  id: string | number,
  locale: LocaleCode,
) =>
  unstable_cache(
    async () => getDocumentById(collection, id, locale),
    [collection, String(id), locale],
    {
      tags: [`${collection}_${id}_${locale}`],
    },
  )
