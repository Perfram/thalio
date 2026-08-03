import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import type { SiteSetting } from '@/payload-types'
import type { LocaleCode } from '@/i18n/locales'

/**
 * Default site name used when the SiteSettings global hasn't been saved yet
 * (e.g. fresh install). Sourced from the central template config so every
 * consumer (layout, metadata, SEO plugin) agrees on the fallback.
 */
export { DEFAULT_SITE_NAME } from '@/config/site'

/**
 * Cross-request persistent cache for the SiteSettings global, keyed + tagged
 * per locale so it can be revalidated by the `global_site-settings_<locale>`
 * tag on save without leaking EN/ES content into each other's cache entries.
 */
const getSiteSettings = (locale: LocaleCode) =>
  unstable_cache(
    async (): Promise<SiteSetting> => {
      const payload = await getPayload({ config: configPromise })
      return payload.findGlobal({
        slug: 'site-settings',
        depth: 1,
        locale,
        fallbackLocale: false,
      })
    },
    ['site-settings', locale],
    { tags: [`global_site-settings_${locale}`] },
  )()

/**
 * Read the SiteSettings global for a given locale. Wrapped in React `cache` so
 * multiple consumers within a single render (layout, header, footer,
 * metadata, ...) dedupe to one lookup per request.
 */
export const getCachedSiteSettings = cache((locale: LocaleCode) => getSiteSettings(locale))
