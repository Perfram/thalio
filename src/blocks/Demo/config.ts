import type { Block } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
  HorizontalRuleFeature,
  UnorderedListFeature,
  OrderedListFeature,
  BlockquoteFeature,
} from '@payloadcms/richtext-lexical'

export const Demo: Block = {
  slug: 'demo',
  interfaceName: 'DemoBlock',
  labels: {
    singular: 'Demo',
    plural: 'Demo',
  },
  fields: [
    {
      name: 'content',
      type: 'richText',
      label: 'Content',
      required: true,
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
            HorizontalRuleFeature(),
            UnorderedListFeature(),
            OrderedListFeature(),
            BlockquoteFeature(),
          ]
        },
      }),
    },
    {
      name: 'trustedHeading',
      type: 'text',
      label: 'Trusted-by heading',
      admin: {
        description: 'Shown above the logo marquee. Leave empty to hide.',
      },
    },
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      label: 'Form',
    },
  ],
}
