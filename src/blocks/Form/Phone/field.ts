import type { Block } from 'payload'

export const phoneField: Block = {
  slug: 'phone',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Name (lowercase, no special characters)',
          required: true,
          admin: {
            width: '50%',
          },
        },
        {
          name: 'label',
          type: 'text',
          label: 'Label',
          localized: true,
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'width',
          type: 'number',
          label: 'Field Width (percentage)',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'placeholder',
          type: 'text',
          label: 'Placeholder',
          localized: true,
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'required',
      type: 'checkbox',
      label: 'Required',
    },
  ],
  labels: {
    plural: 'Phone Fields',
    singular: 'Phone',
  },
}
