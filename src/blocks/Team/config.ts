import type { Block } from 'payload'

import { colorField } from '@/fields/color-picker/field'

export const Team: Block = {
  slug: 'team',
  interfaceName: 'TeamBlock',
  labels: {
    singular: 'Team',
    plural: 'Team',
  },
  fields: [
    colorField({
      name: 'backgroundColor',
      description: 'Optional section background. Leave empty for none.',
      overrides: (field) => ({
        ...field,
        label: 'Background color',
      }),
    }),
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
    {
      name: 'people',
      type: 'array',
      label: 'People',
      labels: {
        singular: 'Person',
        plural: 'People',
      },
      minRows: 1,
      required: true,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: 'Photo',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'Name',
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'role',
              type: 'text',
              label: 'Role',
              required: true,
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'socials',
          type: 'array',
          label: 'Social links',
          labels: {
            singular: 'Social link',
            plural: 'Social links',
          },
          admin: {
            initCollapsed: true,
          },
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              options: [
                { label: 'Website', value: 'website' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'X (Twitter)', value: 'x' },
                { label: 'GitHub', value: 'github' },
                { label: 'Instagram', value: 'instagram' },
                { label: 'Facebook', value: 'facebook' },
                { label: 'YouTube', value: 'youtube' },
                { label: 'Other', value: 'other' },
              ],
            },
            {
              name: 'url',
              type: 'text',
              required: true,
              admin: {
                description: 'Full URL including https://',
              },
            },
          ],
        },
      ],
    },
  ],
}
