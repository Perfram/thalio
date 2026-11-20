import type { Access, AccessArgs, FieldAccess } from 'payload'

import { ADMIN_ROLES } from '@/lib/auth/options'
import type { User } from '@/payload-types'

type UserLike = Partial<Pick<User, 'banned'>> & {
  role?: User['role'] | string
}

/**
 * Checks whether a Payload / Better Auth user holds an admin role and is not banned.
 * Handles both Payload's `hasMany` array (`['admin']`) and Better Auth's comma-delimited string.
 */
export function isAdminUser(user?: UserLike | null): boolean {
  if (!user || user.banned) return false

  const rawRole = user.role
  if (!rawRole) return false

  const roles: string[] = Array.isArray(rawRole)
    ? rawRole
    : typeof rawRole === 'string'
      ? rawRole
          .split(',')
          .map((r) => r.trim())
          .filter(Boolean)
      : []

  return roles.some((role) => (ADMIN_ROLES as readonly string[]).includes(role))
}

export const isAdmin: Access = ({ req: { user } }: AccessArgs<User>) => {
  return isAdminUser(user)
}

export const isAdminField: FieldAccess = ({ req: { user } }) => {
  return isAdminUser(user as User | null | undefined)
}
