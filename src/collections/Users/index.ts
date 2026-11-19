import type { CollectionConfig } from 'payload'

import { COLLECTION_GROUPS } from '@/lib/collectionGroups'

/**
 * Editors. payload-auth adds email, name, role, sessions, and the Better Auth
 * strategy. This file only keeps the admin placement. Do not set `auth: true`
 * or declare `name` again: the plugin owns both.
 *
 * Only users whose role includes `admin` can open /admin.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: COLLECTION_GROUPS.ACCESS,
    defaultColumns: ['name', 'email', 'role'],
    useAsTitle: 'name',
  },
  fields: [],
  timestamps: true,
  versions: false,
}
