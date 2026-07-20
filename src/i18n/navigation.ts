import { createNavigation } from 'next-intl/navigation'

import { routing } from './routing'

/**
 * Locale-aware drop-in replacements for `next/navigation`'s `Link`, `redirect`,
 * `usePathname`, `useRouter`, and `getPathname`. Every internal link in the app
 * should import `Link` from here (instead of `next/link`) so the current
 * locale's prefix (or lack thereof, for the default locale) is applied
 * automatically and consistently.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
