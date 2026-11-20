import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { link } from '@/fields/link'
import { linkGroup } from '@/fields/linkGroup'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  localized: true,
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: 'Type',
      options: [
        {
          label: 'None',
          value: 'none',
        },
        {
          label: 'Home Hero (Dual Audience)',
          value: 'homeHero',
        },
        {
          label: 'High Impact (Selling / Split)',
          value: 'highImpact',
        },
        {
          label: 'Medium Impact',
          value: 'mediumImpact',
        },
        {
          label: 'Low Impact',
          value: 'lowImpact',
        },
      ],
      required: true,
    },

    // ─── Home Hero (Dual Audience: Divers + Dive Centers) ───
    // Uses unnamed UI collapsible + tabs so Postgres identifiers stay well under 63 chars.
    {
      type: 'collapsible',
      label: 'Home Hero Content',
      admin: {
        initCollapsed: false,
        condition: (_, siblingData) => siblingData?.type === 'homeHero',
        description:
          'Dual-audience hero with interactive "For divers" and "For dive centers" switcher. Any field left blank gracefully falls back to default localized copy.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'audience',
              type: 'select',
              label: 'Default Active Tab',
              defaultValue: 'divers',
              options: [
                { label: 'For Divers', value: 'divers' },
                { label: 'For Dive Centers', value: 'diveCenters' },
              ],
              admin: {
                width: '40%',
                description: 'Which audience tab is selected when visitors land on the page.',
              },
            },
            {
              name: 'switcherHint',
              type: 'text',
              label: 'Switcher Callout (optional)',
              admin: {
                width: '60%',
                description: 'Handwritten prompt beside the audience toggle, e.g. "Who are you?".',
              },
            },
          ],
        },
        {
          name: 'homeHeadline',
          type: 'text',
          label: 'Main Headline',
          admin: {
            description:
              'Shared H1 headline across both tabs, e.g. "Dive. Identify. Book. Protect."',
          },
        },
        {
          type: 'tabs',
          tabs: [
            {
              label: 'For Divers Tab',
              fields: [
                {
                  name: 'diversTab',
                  type: 'text',
                  label: 'Tab Button Label',
                  admin: {
                    description: 'Defaults to "For divers" if left blank.',
                  },
                },
                {
                  name: 'diversSubhead',
                  type: 'textarea',
                  label: 'Subheading',
                  admin: {
                    description: 'Supporting copy displayed when "For divers" is active.',
                  },
                },
                {
                  name: 'showStoreButtons',
                  type: 'checkbox',
                  label: 'Show App Store & Google Play Buttons',
                  defaultValue: true,
                  admin: {
                    description:
                      'Automatically prioritizes iOS or Android on mobile. Store URLs are managed in Site Settings -> Apps.',
                  },
                },
                {
                  type: 'row',
                  admin: {
                    condition: (_, siblingData) => siblingData?.showStoreButtons !== false,
                  },
                  fields: [
                    {
                      name: 'appStoreLabel',
                      type: 'text',
                      label: 'App Store Button Text (optional)',
                      admin: {
                        width: '50%',
                        description: 'Defaults to "Download on the App Store".',
                      },
                    },
                    {
                      name: 'googlePlayLabel',
                      type: 'text',
                      label: 'Google Play Button Text (optional)',
                      admin: {
                        width: '50%',
                        description: 'Defaults to "Get it on Google Play".',
                      },
                    },
                  ],
                },
                link({
                  appearances: false,
                  required: false,
                  overrides: {
                    name: 'diversLink',
                    label: 'Secondary CTA Link (optional)',
                    admin: {
                      description:
                        'Defaults to "Explore Thalio App" -> /for-divers if left blank.',
                    },
                  },
                }),
                {
                  name: 'stats',
                  type: 'array',
                  label: 'Audience Stats',
                  maxRows: 4,
                  labels: {
                    singular: 'Stat',
                    plural: 'Stats',
                  },
                  admin: {
                    initCollapsed: false,
                    description:
                      'Proof metrics shown below the CTAs (e.g. "21000+" / "divers exploring with Thalio"). Leave empty to use built-in stats.',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'value',
                          type: 'text',
                          label: 'Value',
                          required: true,
                          admin: {
                            width: '35%',
                            description: 'e.g. "21000+"',
                          },
                        },
                        {
                          name: 'label',
                          type: 'text',
                          label: 'Label',
                          required: true,
                          admin: {
                            width: '65%',
                            description: 'e.g. "divers exploring with Thalio"',
                          },
                        },
                      ],
                    },
                  ],
                },
                {
                  name: 'appVisual',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Divers Product Visual (optional)',
                  admin: {
                    description:
                      'Hero showcase image for the Divers tab. Falls back to the built-in Thalio App visual if empty.',
                  },
                },
              ],
            },
            {
              label: 'For Dive Centers Tab',
              fields: [
                {
                  name: 'centersTab',
                  type: 'text',
                  label: 'Tab Button Label',
                  admin: {
                    description: 'Defaults to "For dive centers" if left blank.',
                  },
                },
                {
                  name: 'centersSubhead',
                  type: 'textarea',
                  label: 'Subheading',
                  admin: {
                    description: 'Supporting copy displayed when "For dive centers" is active.',
                  },
                },
                link({
                  appearances: false,
                  required: false,
                  overrides: {
                    name: 'centersPrimary',
                    label: 'Primary CTA Button (optional)',
                    admin: {
                      description: 'Defaults to "Book a demo" -> /schedule-demo if left blank.',
                    },
                  },
                }),
                link({
                  appearances: false,
                  required: false,
                  overrides: {
                    name: 'centersSecondary',
                    label: 'Secondary CTA Button (optional)',
                    admin: {
                      description:
                        'Defaults to "Explore Thalio Manager" -> /for-dive-centers if left blank.',
                    },
                  },
                }),
                {
                  name: 'showPartnerLogos',
                  type: 'checkbox',
                  label: 'Show Partner Logos Marquee',
                  defaultValue: true,
                  admin: {
                    description: 'Displays partner logos managed in Site Settings -> Partners.',
                  },
                },
                {
                  name: 'webVisual',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Dive Centers Product Visual (optional)',
                  admin: {
                    description:
                      'Hero showcase image for the Dive Centers tab. Falls back to the built-in Thalio Manager visual if empty.',
                  },
                },
              ],
            },
          ],
        },
      ],
    },

    // ─── Shared Standard Hero Fields (High / Medium / Low Impact) ───
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Eyebrow / Badge (optional)',
      admin: {
        condition: (_, { type } = {}) => type === 'highImpact',
        description:
          'Short label above the H1 on selling pages, e.g. "Thalio Manager · For Dive Centers" or "Thalio App".',
      },
    },
    {
      name: 'heading',
      type: 'text',
      admin: {
        condition: (_, { type } = {}) => !['none', 'homeHero'].includes(type),
      },
      label: 'Heading',
      required: true,
    },
    {
      name: 'richText',
      type: 'richText',
      admin: {
        condition: (_, { type } = {}) => !['none', 'homeHero'].includes(type),
      },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: 'Subheading',
    },
    linkGroup({
      appearances: ['default', 'outline'],
      overrides: {
        maxRows: 2,
        admin: {
          condition: (_, { type } = {}) => !['none', 'homeHero'].includes(type),
        },
      },
    }),
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) => ['highImpact', 'mediumImpact'].includes(type),
        description:
          'Right-column product/dive visual on High Impact; full-width showcase media on Medium Impact.',
      },
      relationTo: 'media',
      required: true,
    },
    {
      name: 'highImpact',
      type: 'group',
      label: 'Selling Hero Options',
      admin: {
        condition: (_, { type } = {}) => type === 'highImpact',
        description:
          'Conversion options for selling pages such as For Divers and For Dive Centers.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'theme',
              type: 'select',
              label: 'Visual Theme',
              defaultValue: 'ocean',
              options: [
                { label: 'Ocean Dark (Signature)', value: 'ocean' },
                { label: 'Light Surface', value: 'light' },
              ],
              admin: {
                width: '50%',
              },
            },
            {
              name: 'trustType',
              type: 'select',
              label: 'Social Proof Below CTAs',
              defaultValue: 'none',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Partner Logos (Site Settings)', value: 'partnerLogos' },
                { label: 'Proof Metric / Caption', value: 'metric' },
              ],
              admin: {
                width: '50%',
              },
            },
          ],
        },
        {
          name: 'showAppStoreButtons',
          type: 'checkbox',
          label: 'Show App Store & Google Play Download Buttons',
          defaultValue: false,
          admin: {
            description:
              'Great for diver-facing pages like For Divers. Automatically detects iOS/Android and uses URLs from Site Settings -> Apps.',
          },
        },
        {
          type: 'row',
          admin: {
            condition: (_, siblingData) => siblingData?.trustType === 'metric',
          },
          fields: [
            {
              name: 'trustMetric',
              type: 'text',
              label: 'Metric Value',
              admin: {
                width: '35%',
                description: 'e.g. "21,000+" or "4.9 ★"',
              },
            },
            {
              name: 'trustLabel',
              type: 'text',
              label: 'Metric Caption',
              admin: {
                width: '65%',
                description: 'e.g. "divers exploring with Thalio worldwide"',
              },
            },
          ],
        },
      ],
    },
  ],
  label: false,
}
