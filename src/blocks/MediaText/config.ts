import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { colorField } from '@/fields/color-picker/field'
import { iconField } from '@/fields/lucide-icon-picker/field'
import { linkGroup } from '@/fields/linkGroup'

export const MediaText: Block = {
  slug: 'mediaText',
  interfaceName: 'MediaTextBlock',
  labels: {
    singular: 'Media & text',
    plural: 'Media & text',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'mediaPosition',
          type: 'radio',
          defaultValue: 'right',
          label: 'Media position',
          required: true,
          admin: {
            layout: 'horizontal',
            width: '50%',
          },
          options: [
            {
              label: 'Right',
              value: 'right',
            },
            {
              label: 'Left',
              value: 'left',
            },
          ],
        },
        colorField({
          name: 'backgroundColor',
          description: 'Optional section background. Leave empty for none.',
          overrides: (field) => ({
            ...field,
            label: 'Background color',
            admin: {
              ...field.admin,
              width: '50%',
            },
          }),
        }),
      ],
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Heading',
      required: true,
    },
    {
      name: 'richText',
      type: 'richText',
      label: 'Text',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures.filter((feature) => feature.key !== 'heading'),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
    },
    {
      name: 'enableIcons',
      type: 'checkbox',
      label: 'Show icon items',
      defaultValue: false,
    },
    {
      name: 'iconStyle',
      type: 'select',
      label: 'Icon layout',
      defaultValue: 'list',
      options: [
        {
          label: 'Icon list',
          value: 'list',
        },
        {
          label: 'Icon cards',
          value: 'cards',
        },
      ],
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.enableIcons),
        description:
          'List is icon + text. Cards are a grid of up to 4 with a title and description.',
      },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Icon items',
      labels: {
        singular: 'Item',
        plural: 'Items',
      },
      maxRows: 4,
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.enableIcons),
        description: 'Up to 4 items.',
        initCollapsed: true,
      },
      fields: [
        iconField(),
        {
          name: 'title',
          type: 'text',
          label: 'Text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Description',
          admin: {
            condition: (_data, _siblingData, ctx) => ctx?.blockData?.iconStyle === 'cards',
          },
        },
      ],
    },
    {
      name: 'showPartners',
      type: 'checkbox',
      label: 'Show partners marquee',
      defaultValue: false,
      admin: {
        description: 'Uses the partner logos from Site Settings.',
      },
    },
    {
      name: 'partnersHeading',
      type: 'text',
      label: 'Partners heading',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.showPartners),
        description: 'Shown above the logo marquee. Leave empty to hide.',
      },
    },
    linkGroup({
      appearances: ['default', 'outline'],
      overrides: {
        maxRows: 2,
      },
    }),
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Image or video',
      filterOptions: {
        or: [
          {
            mimeType: {
              contains: 'image',
            },
          },
          {
            mimeType: {
              contains: 'video',
            },
          },
        ],
      },
      admin: {
        description: 'Upload an image or video for the media column.',
      },
    },
  ],
}
