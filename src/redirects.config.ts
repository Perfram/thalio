import { envCache, fileCache } from '@whatworks/payload-redirects/cache'
import { defineRedirectsConfig } from '@whatworks/payload-redirects/middleware'
import { vercelRuntimeCache } from '@whatworks/payload-redirects/vercel'

/**
 * Shared redirects config for the Payload plugin (writer) and `proxy.ts` (reader).
 * Both sides must use the same cache backing store.
 *
 * Locally: JSON file under `.next/cache` (bridges Next's separate middleware/
 * server module graphs). On Vercel: Runtime Cache.
 */
export const redirectsConfig = defineRedirectsConfig({
  cache: envCache({
    development: fileCache(),
    production: vercelRuntimeCache(),
  }),
  api: '/api',
  endpointsPath: '/payload-redirects',
  // Read here, not from `@/lib/env`. This module is imported by middleware (`src/proxy.ts`),
  // which cannot load the server-only env module. `env.REDIRECTS_SECRET` is the same value.
  secret: process.env.REDIRECTS_SECRET,
})
