import type { GlobalConfig, GroupField } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

function optionalLink(overrides: Parameters<typeof link>[0] = {}): GroupField {
  const field = link(overrides) as GroupField

  for (const child of field.fields) {
    if (child.type === 'row') {
      for (const rowChild of child.fields) {
        if ('required' in rowChild) rowChild.required = false
      }
    } else if ('required' in child) {
      child.required = false
    }
  }

  return field
}

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'announcement',
      type: 'group',
      label: 'Announcement banner',
      admin: {
        description:
          'Site-wide banner above the header. Toggle and copy are per locale — e.g. show in English but not Spanish. Not dismissable by visitors.',
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Show announcement banner',
          defaultValue: false,
          localized: true,
          admin: {
            description: 'Applies only to the currently selected locale.',
          },
        },
        {
          name: 'badge',
          type: 'text',
          label: 'Badge',
          localized: true,
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
            description: 'Optional short label, e.g. "New".',
          },
        },
        {
          name: 'message',
          type: 'text',
          label: 'Message',
          localized: true,
          required: true,
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
            description: 'Main announcement text shown in the banner.',
          },
        },
        optionalLink({
          appearances: false,
          overrides: {
            name: 'link',
            label: 'Link',
            admin: {
              condition: (_, siblingData) => Boolean(siblingData?.enabled),
              description: 'Optional CTA after the message, e.g. "See what changed".',
            },
          },
        }),
      ],
    },
    {
      name: 'navItems',
      type: 'array',
      localized: true,
      fields: [
        link({
          appearances: false,
        }),
        {
          name: 'children',
          type: 'array',
          maxRows: 6,
          admin: {
            initCollapsed: true,
            description:
              'Optional dropdown items. If any are added, this nav item renders as a dropdown trigger on desktop and an accordion on mobile.',
          },
          fields: [
            link({
              appearances: false,
            }),
            {
              name: 'description',
              type: 'textarea',
              admin: {
                description: 'Short supporting copy shown under the title in the dropdown.',
              },
            },
          ],
        },
      ],
      maxRows: 6,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
    link({
      appearances: ['default', 'outline'],
      overrides: {
        name: 'ctaLink',
        label: 'CTA button',
        admin: {
          description: 'Optional call-to-action button shown on the right side of the header.',
        },
      },
    }),
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
  versions: false,
}
