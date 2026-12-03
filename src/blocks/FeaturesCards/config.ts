import type { Block } from 'payload'

import { colorField } from '@/fields/color-picker/field'

const CARD_BACK_PRESETS = ['#dbeafe', '#e0f2fe', '#d1fae5', '#fef3c7', '#fce7f3', '#e2e8f0']

export const FeaturesCards: Block = {
  slug: 'featuresCards',
  interfaceName: 'FeaturesCardsBlock',
  labels: {
    singular: 'Features cards',
    plural: 'Features cards',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      required: true,
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Cards',
      labels: {
        singular: 'Card',
        plural: 'Cards',
      },
      minRows: 1,
      required: true,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Title',
          required: true,
        },
        {
          name: 'text',
          type: 'textarea',
          label: 'Text',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: 'Image',
          filterOptions: {
            mimeType: {
              contains: 'image',
            },
          },
        },
        colorField({
          name: 'backgroundColor',
          description: 'Peeks out from behind the card when it tilts.',
          colorPresets: CARD_BACK_PRESETS,
        }),
      ],
    },
  ],
}
