import type { Block } from 'payload'

import { link } from '@/fields/link'

export const FAQ: Block = {
  slug: 'faq',
  interfaceName: 'FAQBlock',
  labels: {
    singular: 'FAQ',
    plural: 'FAQs',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      defaultValue: 'FAQ',
      required: true,
    },
    {
      type: 'group',
      name: 'contact',
      label: 'Contact column',
      fields: [
        {
          name: 'avatar',
          type: 'upload',
          relationTo: 'media',
          label: 'Avatar',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'Name',
              defaultValue: 'Sarah Johnson',
              admin: { width: '50%' },
            },
            {
              name: 'role',
              type: 'text',
              label: 'Role',
              defaultValue: 'Customer Success Manager',
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'heading',
          type: 'text',
          label: 'Contact heading',
          defaultValue: 'Still have questions?',
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Contact description',
          defaultValue:
            "Can't find what you're looking for? Our team is here to help! Whether you need clarification, have a specific question, or want to learn more about our services, we'd love to hear from you. Let's get you the answers you need.",
        },
        link({
          appearances: false,
          overrides: {
            name: 'link',
            label: 'Contact link',
            admin: {
              description: 'e.g. Contact us',
            },
          },
        }),
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Questions',
      labels: {
        singular: 'Question',
        plural: 'Questions',
      },
      minRows: 1,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'question',
          type: 'text',
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
}
