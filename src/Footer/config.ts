import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'
import { COLLECTION_GROUPS } from '@/lib/collectionGroups'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  admin: {
    group: COLLECTION_GROUPS.SETTINGS,
  },
  fields: [
    {
      name: 'ctaTitle',
      type: 'text',
      label: 'CTA heading',
      localized: true,
      defaultValue: 'Start your free trial today',
      admin: {
        description: 'Large headline above the footer navigation.',
      },
    },
    {
      name: 'ctaDescription',
      type: 'textarea',
      label: 'CTA description',
      localized: true,
      defaultValue:
        'The fit-for-purpose tool for dive centers to plan trips, manage bookings, and grow.',
      admin: {
        description: 'Supporting sentence under the CTA heading.',
      },
    },
    link({
      appearances: ['default', 'outline'],
      overrides: {
        name: 'ctaLink',
        label: 'CTA button',
        admin: {
          description: 'Primary call-to-action button in the footer.',
        },
      },
    }),
    {
      name: 'navItems',
      type: 'array',
      label: 'Menu links',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 12,
      admin: {
        initCollapsed: true,
        description:
          'Primary footer menu (Product, Pricing, About, etc.). Social profiles come from Site Settings.',
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
    {
      name: 'legalLinks',
      type: 'array',
      label: 'Legal links',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 8,
      admin: {
        initCollapsed: true,
        description:
          'Secondary links such as Privacy Policy and Terms. Cookie settings are always shown here.',
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
  versions: false,
}
