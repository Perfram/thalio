import createMiddleware from 'next-intl/middleware'

import { routing } from '@/i18n/routing'

export default createMiddleware(routing)

export const config = {
  // Match every pathname except: Payload's /admin and /api, Next.js internals,
  // and anything with a file extension (static assets, sitemap*.xml,
  // robots.txt, favicon.ico, etc.) — those are served as-is, unlocalized.
  matcher: ['/((?!api|admin|_next|_vercel|.*\\..*).*)'],
}
