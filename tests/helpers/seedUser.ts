import { randomUUID } from 'node:crypto'

import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

export const testUser = {
  email: 'dev@payloadcms.com',
  password: 'test-password',
}

/**
 * Creates an admin through Better Auth. Payload's local API no longer stores
 * passwords; an invitation is required because public sign-up is closed.
 */
export async function seedTestUser(): Promise<void> {
  const payload = await getPayload({ config })

  await payload.delete({
    collection: 'users',
    where: { email: { equals: testUser.email } },
    overrideAccess: true,
  })

  const token = randomUUID()
  await payload.create({
    collection: 'admin-invitations',
    data: {
      role: 'admin',
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
    overrideAccess: true,
  })

  const auth = (payload as { betterAuth?: { api: { signUpEmail: Function } } }).betterAuth
  if (!auth) throw new Error('Better Auth is not attached to Payload')

  await auth.api.signUpEmail({
    body: {
      email: testUser.email,
      password: testUser.password,
      name: 'Dev',
    },
    headers: new Headers({ 'x-admin-invite-token': token }),
  })
}

export async function cleanupTestUser(): Promise<void> {
  const payload = await getPayload({ config })

  await payload.delete({
    collection: 'users',
    where: { email: { equals: testUser.email } },
    overrideAccess: true,
  })
}
