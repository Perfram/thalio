import { toNextJsHandler } from 'better-auth/next-js'

import { getPayloadClient } from '@/lib/payload'

/**
 * Better Auth's HTTP API. The Payload admin login, Google callback, and
 * authenticator-app setup all call this route.
 */
async function handler(request: Request) {
  const payload = await getPayloadClient()
  const { GET, POST } = toNextJsHandler(payload.betterAuth)
  return request.method === 'POST' ? POST(request) : GET(request)
}

export { handler as GET, handler as POST }
