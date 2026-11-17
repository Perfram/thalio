import { describe, expect, it } from 'vitest'

import { AUTH_ISSUER, buildAuthOptions } from '@/lib/auth/options'
import type { Env } from '@/lib/env'

const source = {
  PAYLOAD_SECRET: 'secret',
  NEXT_PUBLIC_SERVER_URL: 'http://localhost:3000',
} as Env

describe('buildAuthOptions', () => {
  it('uses an authenticator app and leaves emailed codes and passkeys out', () => {
    const options = buildAuthOptions(source)
    const ids = options.plugins?.map((plugin) => plugin.id)

    expect(ids).toEqual(['admin', 'two-factor', 'next-cookies'])
    expect(options.plugins?.find((plugin) => plugin.id === 'two-factor')?.options).toMatchObject({
      issuer: AUTH_ISSUER,
    })
    expect(options.plugins?.find((plugin) => plugin.id === 'two-factor')?.options).not.toHaveProperty(
      'otpOptions',
    )
  })

  it('leaves Google off until both credentials are set', () => {
    expect(buildAuthOptions(source).socialProviders).toEqual({})
    expect(
      buildAuthOptions({
        ...source,
        GOOGLE_CLIENT_ID: 'id',
        GOOGLE_CLIENT_SECRET: 'secret',
      }).socialProviders,
    ).toMatchObject({ google: { clientId: 'id' } })
  })

  it('refuses a half-configured Google provider', () => {
    expect(() => buildAuthOptions({ ...source, GOOGLE_CLIENT_ID: 'id' })).toThrow(/GOOGLE_CLIENT_SECRET/)
  })
})
