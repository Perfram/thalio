import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import type { LocaleCode } from '@/i18n/locales'

export async function getRedirects(locale: LocaleCode, depth = 1) {
  const payload = await getPayload({ config: configPromise })

  const { docs: redirects } = await payload.find({
    collection: 'redirects',
    depth,
    locale,
    limit: 0,
    pagination: false,
  })

  return redirects
}

/**
 * Returns a unstable_cache function mapped with the cache tag for 'redirects'.
 *
 * Cache all redirects for a given locale together to avoid multiple fetches
 * (the `from` field is localized, so each locale can define its own set).
 */
export const getCachedRedirects = (locale: LocaleCode) =>
  unstable_cache(async () => getRedirects(locale), ['redirects', locale], {
    tags: ['redirects'],
  })
