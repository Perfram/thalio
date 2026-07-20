import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { COLLECTION_GROUPS } from '@/lib/collectionGroups'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    group: COLLECTION_GROUPS.ACCESS,
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
    },
  ],
  timestamps: true,
  versions: false,
}
