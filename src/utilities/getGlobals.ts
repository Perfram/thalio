import type { Config } from '@/payload-types'

import configPromise from '@payload-config'
import { type DataFromGlobalSlug, getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import type { LocaleCode } from '@/i18n/locales'

type Global = keyof Config['globals']

async function getGlobal<T extends Global>(
  slug: T,
  depth = 0,
  locale: LocaleCode,
): Promise<DataFromGlobalSlug<T>> {
  const payload = await getPayload({ config: configPromise })

  const global = await payload.findGlobal({
    slug,
    depth,
    locale,
    fallbackLocale: false,
    overrideAccess: true,
  })

  return global
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug.
 * `locale` is part of both the cache key and the tag so that EN/ES content
 * never leaks across each other's cache entries.
 */
export const getCachedGlobal = <T extends Global>(slug: T, depth = 0, locale: LocaleCode) =>
  unstable_cache(async () => getGlobal<T>(slug, depth, locale), [slug, locale], {
    tags: [`global_${slug}_${locale}`],
  })
