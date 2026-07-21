import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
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
              localized: true,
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
