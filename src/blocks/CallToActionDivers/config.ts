import type { Block } from 'payload'

import { link } from '@/fields/link'

export const CallToActionDivers: Block = {
  slug: 'ctaDivers',
  interfaceName: 'CallToActionDiversBlock',
  labels: {
    singular: 'CTA — Divers',
    plural: 'CTAs — Divers',
  },
  fields: [
    {
      name: 'backgroundImage',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Background image',
      admin: {
        description:
          'Full-bleed photo behind the banner. Prefer a dive/ocean scene with room for a dark overlay.',
      },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      required: true,
      defaultValue: 'Your next dive starts in the Thalio app.',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
      defaultValue:
        'Discover species, log dives, and explore the ocean with an app built for divers.',
    },
    link({
      appearances: false,
      overrides: {
        name: 'link',
        label: 'CTA button',
        admin: {
          description: 'Primary action — typically App Store, Google Play, or an app landing page.',
        },
      },
    }),
    {
      name: 'socialProof',
      type: 'group',
      label: 'Social proof card',
      admin: {
        description:
          'Optional trust card on the right. Avatars are fixed in the design; editors only set metric and caption.',
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Show social proof card',
          defaultValue: true,
        },
        {
          name: 'metric',
          type: 'text',
          label: 'Metric',
          defaultValue: '15K',
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
            description: 'Large figure, e.g. "15K" or "4.9★".',
          },
        },
        {
          name: 'caption',
          type: 'text',
          label: 'Caption',
          defaultValue: 'Chosen by 15,000+ divers worldwide',
          admin: {
            condition: (_, siblingData) => Boolean(siblingData?.enabled),
          },
        },
      ],
    },
  ],
}
