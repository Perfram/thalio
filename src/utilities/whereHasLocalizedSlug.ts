import type { Where } from 'payload'

/**
 * Require a localized slug for the active query locale.
 *
 * Payload localizes fields, not documents — `locale: 'es'` alone still returns
 * every post and fills missing Spanish fields from English when fallback is on.
 * Pair this with `fallbackLocale: false` on find/count so listings only include
 * docs that actually have a translation.
 */
export function whereHasLocalizedSlug(where?: Where): Where {
  const slugExists: Where = { slug: { exists: true } }
  if (!where) return slugExists
  return { and: [where, slugExists] }
}
