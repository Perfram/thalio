import type { Access } from 'payload'

import type { User } from '@/payload-types'
import { isAdminUser } from './isAdmin'

export const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (isAdminUser(user as User | null | undefined)) {
    return true
  }

  return {
    _status: {
      equals: 'published',
    },
  }
}
