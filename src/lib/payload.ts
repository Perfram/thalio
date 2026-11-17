import 'server-only'

import { getPayload, type BasePayload } from 'payload'

import config from '@payload-config'

type PayloadWithAuth = BasePayload & {
  betterAuth: Parameters<typeof import('better-auth/next-js').toNextJsHandler>[0]
}

/** Payload instance for server code. `getPayload` caches this per process. */
export async function getPayloadClient(): Promise<PayloadWithAuth> {
  const payload = await getPayload({ config })
  return payload as PayloadWithAuth
}
