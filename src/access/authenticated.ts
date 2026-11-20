import type { AccessArgs } from 'payload'

import type { User } from '@/payload-types'
import { isAdminUser } from './isAdmin'

type isAuthenticated = (args: AccessArgs<User>) => boolean

export const authenticated: isAuthenticated = ({ req: { user } }) => {
  return isAdminUser(user)
}
