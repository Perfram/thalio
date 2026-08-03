import type { Where } from 'payload'

/**
 * Require a localized slug for the active query locale.
 *
 * Payload localizes fields, not documents — `locale: 'es'` alone still returns
 * every post. With `fallback: false` (and `fallbackLocale: false` on queries),
 * listings only include docs that actually have a translation for that locale.
 */
export function whereHasLocalizedSlug(where?: Where): Where {
  const slugExists: Where = { slug: { exists: true } }
  if (!where) return slugExists
  return { and: [where, slugExists] }
}
