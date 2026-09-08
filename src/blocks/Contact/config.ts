import type { Block } from 'payload'

import { iconField } from '@/fields/lucide-icon-picker/field'
import { link } from '@/fields/link'

export const Contact: Block = {
  slug: 'contact',
  interfaceName: 'ContactBlock',
  labels: {
    singular: 'Contact',
    plural: 'Contact',
  },
  fields: [
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      label: 'Form',
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Cards',
      labels: {
        singular: 'Card',
        plural: 'Cards',
      },
      maxRows: 4,
      admin: {
        initCollapsed: true,
        description: 'Up to 4 cards.',
      },
      fields: [
        iconField(),
        {
          name: 'heading',
          type: 'text',
          label: 'Heading',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
        },
        link({
          appearances: false,
          overrides: {
            name: 'link',
            label: 'Action',
            admin: {
              description: 'Optional. Use a custom URL for mailto:, tel:, or map links.',
            },
          },
        }),
      ],
    },
  ],
}
