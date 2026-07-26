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
  secret: process.env.REDIRECTS_SECRET,
})
