import type { NextFetchEvent, NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import {
  isCachedRedirect,
  mergeForwardedQuery,
  resolveRedirect,
} from '@whatworks/payload-redirects'

import { routing } from '@/i18n/routing'
import { buildLocalizedPath } from '@/config/site'
import { isExternalHref, parseLocalizedPath } from '@/utilities/href'
import { redirectsConfig } from '@/redirects.config'

const handleI18nRouting = createIntlMiddleware(routing)

const SECRET_HEADER = 'x-payload-redirects-secret'
const endpointsPath = redirectsConfig.endpointsPath
const apiBase = redirectsConfig.api

function postRedirectsEndpoint(requestUrl: URL, path: string): Promise<Response> {
  const url = new URL(`${apiBase}${endpointsPath}${path}`, requestUrl.origin)
  return fetch(url, {
    cache: 'no-store',
    method: 'POST',
    ...(redirectsConfig.secret ? { headers: { [SECRET_HEADER]: redirectsConfig.secret } } : {}),
  })
}

/**
 * Locale-aware redirect matcher on top of the shared redirects cache.
 *
 * Editors store unprefixed `from` / reference destinations (same as before).
 * Requests arrive with next-intl prefixes (`/es/...`); we strip the locale for
 * matching, filter cache entries to the active locale, then re-apply the
 * locale prefix to relative destinations.
 */
async function handleRedirects(
  request: NextRequest,
  event?: NextFetchEvent,
): Promise<NextResponse | undefined> {
  const { locale, path: unprefixedPath } = parseLocalizedPath(request.nextUrl.pathname)

  let entries
  try {
    entries = await redirectsConfig.cache.get()
  } catch {
    return undefined
  }

  if (entries === null) {
    const refresh = postRedirectsEndpoint(request.nextUrl, '/refresh-cache').then(() => undefined)
    if (event?.waitUntil) event.waitUntil(refresh)
    else void refresh.catch(() => {})
    return undefined
  }

  const localizedEntries = entries
    .filter(isCachedRedirect)
    .filter((entry) => !entry.locale || entry.locale === locale)

  if (localizedEntries.length === 0) return undefined

  const matchUrl = new URL(request.url)
  matchUrl.pathname = unprefixedPath

  const resolved = resolveRedirect(localizedEntries, matchUrl)
  if (!resolved) return undefined

  let destination = resolved.redirect.forwardQuery
    ? mergeForwardedQuery(resolved.destination, request.nextUrl.search)
    : resolved.destination

  if (!isExternalHref(destination) && destination.startsWith('/')) {
    const { path } = parseLocalizedPath(destination)
    destination = buildLocalizedPath(locale, path)
  }

  const hit = postRedirectsEndpoint(request.nextUrl, `/hit/${resolved.redirect.id}`).then(
    () => undefined,
  )
  if (event?.waitUntil) event.waitUntil(hit)
  else void hit.catch(() => {})

  return NextResponse.redirect(new URL(destination, request.url), resolved.redirect.status)
}

export default async function proxy(request: NextRequest, event: NextFetchEvent) {
  // Expose the raw pathname for Server Components (Header language switcher SSR seed).
  // Must be set on the request — response headers aren't readable from `headers()` in RSC.
  request.headers.set('x-pathname', request.nextUrl.pathname)

  const redirected = await handleRedirects(request, event)
  if (redirected) return redirected

  return handleI18nRouting(request)
}

export const config = {
  // Match every pathname except: Payload's /admin and /api, draft preview
  // routes under /next (outside [locale]), Next.js internals, and anything
  // with a file extension (static assets, sitemap*.xml, robots.txt, etc.).
  // Without excluding /next, next-intl rewrites /next/preview → /en/next/preview
  // and the route handler 404s.
  matcher: ['/((?!api|admin|next|_next|_vercel|.*\\..*).*)'],
}
