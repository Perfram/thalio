import type { Block } from 'payload'

export const FishCollect: Block = {
  slug: 'fishCollect',
  interfaceName: 'FishCollectBlock',
  labels: {
    singular: 'Fish Collect',
    plural: 'Fish Collect',
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      defaultValue: 'Collect marine life',
      required: true,
      admin: {
        hidden: true,
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'fish',
      type: 'array',
      label: 'Fish',
      labels: {
        singular: 'Fish',
        plural: 'Fish',
      },
      minRows: 1,
      maxRows: 6,
      required: true,
      admin: {
        initCollapsed: true,
        description: 'Up to 6. They are placed in the space around the other sections.',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Common name',
          required: true,
        },
        {
          name: 'scientificName',
          type: 'text',
          label: 'Scientific name',
          admin: {
            description: 'Shown in a tooltip after the fish is collected.',
          },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          admin: {
            description: 'Prefer a transparent PNG so the locked silhouette looks clean.',
          },
        },
        {
          name: 'rarity',
          type: 'select',
          required: true,
          defaultValue: 'common',
          admin: {
            description: 'Shown as a colored dot on the card, and named in the tooltip after collection.',
          },
          options: [
            { label: 'Common', value: 'common' },
            { label: 'Uncommon', value: 'uncommon' },
            { label: 'Rare', value: 'rare' },
            { label: 'Epic', value: 'epic' },
          ],
        },
      ],
    },
  ],
}
