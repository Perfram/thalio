import type { Block } from 'payload'

export const Mentions: Block = {
  slug: 'mentions',
  interfaceName: 'MentionsBlock',
  labels: {
    singular: 'Mentions',
    plural: 'Mentions',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      defaultValue: 'Mentions',
      required: true,
    },
    {
      name: 'items',
      type: 'array',
      label: 'Mentions',
      labels: {
        singular: 'Mention',
        plural: 'Mentions',
      },
      minRows: 1,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Name',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'year',
              type: 'text',
              label: 'Year',
              required: true,
              admin: { width: '30%' },
            },
            {
              name: 'url',
              type: 'text',
              label: 'URL',
              admin: {
                width: '70%',
                description: 'Optional link for the mention name. Opens in a new tab.',
              },
            },
          ],
        },
      ],
    },
  ],
}
