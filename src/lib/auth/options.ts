/**
 * Better Auth options for the Payload admin.
 *
 * Password sign-in, optional Google, and an authenticator-app second factor.
 * Public registration stays closed: a new account needs an admin invitation.
 * Passkeys and emailed one-time codes are intentionally absent.
 */
import type { BetterAuthOptions, PayloadAuthOptions } from 'payload-auth/better-auth'
import { nextCookies } from 'better-auth/next-js'
import { admin, twoFactor } from 'better-auth/plugins'
import type { BetterAuthPlugin } from 'better-auth'

import { COLLECTION_GROUPS } from '@/lib/collectionGroups'
import { env, type Env } from '@/lib/env'
import { getServerSideURL } from '@/utilities/getURL'

export const ROLES = ['user', 'admin'] as const
export const ADMIN_ROLES = ['admin'] as const

export const AUTH_ISSUER = 'Thalio'

function appURL(source: Env): string {
  return (source.NEXT_PUBLIC_SERVER_URL ?? getServerSideURL()).replace(/\/$/, '')
}

function socialProviders(source: Env): NonNullable<BetterAuthOptions['socialProviders']> {
  const clientId = source.GOOGLE_CLIENT_ID
  const clientSecret = source.GOOGLE_CLIENT_SECRET
  if (!clientId && !clientSecret) return {}
  if (!clientId || !clientSecret) {
    throw new Error(
      'Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, or leave both empty. Google sign-in stays off until both are set.',
    )
  }
  return { google: { clientId, clientSecret } }
}

export function buildAuthOptions(source: Env): BetterAuthOptions {
  const url = appURL(source)
  const plugins: BetterAuthPlugin[] = [
    // Roles. payload-auth reads users.roles and users.adminRoles from this plugin.
    admin(),
    // Authenticator-app codes only. No otpOptions, so no emailed second factor.
    twoFactor({ issuer: AUTH_ISSUER }),
    // Must be last so Set-Cookie from server actions is written.
    nextCookies(),
  ]

  return {
    appName: AUTH_ISSUER,
    baseURL: url,
    secret: source.BETTER_AUTH_SECRET ?? source.PAYLOAD_SECRET,
    trustedOrigins: [url],
    emailAndPassword: {
      enabled: true,
      // Invite checks live on the payload-auth middleware. Disabling sign-up here
      // would also block the first-admin and invitation forms.
      disableSignUp: false,
      requireEmailVerification: false,
    },
    socialProviders: socialProviders(source),
    session: {
      cookieCache: { enabled: true, maxAge: 60 * 5 },
    },
    plugins,
  }
}

export const betterAuthOptions = buildAuthOptions(env)

export const payloadAuthOptions = {
  users: {
    roles: [...ROLES],
    adminRoles: [...ADMIN_ROLES],
    defaultRole: 'user',
    defaultAdminRole: 'admin',
    allowedFields: ['name'],
  },
  collectionAdminGroup: COLLECTION_GROUPS.ACCESS,
  hidePluginCollections: false,
  // A Google or email sign-up without an invitation is rejected.
  requireAdminInviteForSignUp: true,
  betterAuthOptions,
  adminInvitations: {
    // payload-auth 3.0.0 creates the first-admin invitation without expiresAt
    // although the field is required, which breaks the /admin bootstrap.
    collectionOverrides: ({ collection }) => ({
      ...collection,
      fields: collection.fields.map((field) => {
        if (field.type === 'date' && field.name === 'expiresAt') {
          return {
            ...field,
            defaultValue: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          }
        }
        return field
      }),
    }),
  },
} satisfies PayloadAuthOptions
