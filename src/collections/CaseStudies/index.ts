import type { CollectionConfig } from 'payload'

import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Banner } from '../../blocks/Banner/config'
import { Code } from '../../blocks/Code/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateCaseStudy, revalidateCaseStudyDelete } from './hooks/revalidateCaseStudy'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { slugField } from 'payload'
import { COLLECTION_GROUPS } from '@/lib/collectionGroups'
import { metaRobotsFields } from '@/fields/metaRobots'

const storyRichText = {
  type: 'richText' as const,
  editor: lexicalEditor({
    features: ({ rootFeatures }) => {
      return [
        ...rootFeatures,
        HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
        BlocksFeature({ blocks: [Banner, Code, MediaBlock] }),
        FixedToolbarFeature(),
        InlineToolbarFeature(),
        HorizontalRuleFeature(),
      ]
    },
  }),
}

export const CaseStudies: CollectionConfig = {
  slug: 'case-studies',
  trash: true,
  labels: {
    singular: 'Case Study',
    plural: 'Case Studies',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    customerName: true,
    location: true,
    centerType: true,
    summary: true,
    customerLogo: true,
    heroImage: true,
    metrics: true,
    meta: {
      image: true,
      description: true,
    },
  },
  admin: {
    group: COLLECTION_GROUPS.CONTENT,
    defaultColumns: ['title', 'customerName', 'centerType', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'case-studies',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'case-studies',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
      admin: {
        description:
          'Headline for the case study, e.g. "How Blue Horizon cut booking admin in half".',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'summary',
              type: 'textarea',
              localized: true,
              admin: {
                description: 'Short teaser shown on listing cards and social previews.',
              },
            },
            {
              name: 'challenge',
              ...storyRichText,
              label: 'Challenge',
              localized: true,
              admin: {
                description: 'What problem the dive center faced before Thalio.',
              },
            },
            {
              name: 'solution',
              ...storyRichText,
              label: 'Solution',
              localized: true,
              admin: {
                description: 'How Thalio was rolled out and used day to day.',
              },
            },
            {
              name: 'results',
              ...storyRichText,
              label: 'Results',
              localized: true,
              admin: {
                description: 'Outcomes after adopting Thalio.',
              },
            },
            {
              name: 'metrics',
              type: 'array',
              localized: true,
              labels: {
                singular: 'Metric',
                plural: 'Metrics',
              },
              admin: {
                description:
                  'Key results highlighted on the page, e.g. "+40%" / "Online bookings".',
              },
              fields: [
                {
                  name: 'value',
                  type: 'text',
                  required: true,
                  admin: {
                    width: '40%',
                    description: 'e.g. "+40%" or "12 hrs/week"',
                  },
                },
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  admin: {
                    width: '60%',
                    description: 'e.g. "Online bookings" or "Saved on admin"',
                  },
                },
              ],
            },
            {
              name: 'testimonial',
              type: 'group',
              localized: true,
              fields: [
                {
                  name: 'quote',
                  type: 'textarea',
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                      admin: {
                        width: '50%',
                        description: 'Person quoted, e.g. "Maria Santos"',
                      },
                    },
                    {
                      name: 'role',
                      type: 'text',
                      admin: {
                        width: '50%',
                        description: 'e.g. "Owner, Blue Horizon Dive Center"',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Customer',
          fields: [
            {
              name: 'customerName',
              type: 'text',
              required: true,
              admin: {
                description: 'Dive center or company name.',
              },
            },
            {
              name: 'customerLogo',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'location',
              type: 'text',
              admin: {
                description: 'e.g. "Sharm El Sheikh, Egypt"',
              },
            },
            {
              name: 'centerType',
              type: 'select',
              options: [
                { label: 'Dive shop', value: 'dive_shop' },
                { label: 'Resort', value: 'resort' },
                { label: 'Liveaboard', value: 'liveaboard' },
                { label: 'Training center', value: 'training_center' },
                { label: 'Club', value: 'club' },
              ],
            },
            {
              name: 'website',
              type: 'text',
              admin: {
                description: 'Customer website URL (optional).',
              },
            },
            {
              name: 'relatedCaseStudies',
              type: 'relationship',
              filterOptions: ({ id }) => {
                return {
                  id: {
                    not_in: [id],
                  },
                }
              },
              hasMany: true,
              relationTo: 'case-studies',
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
            metaRobotsFields,
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        position: 'sidebar',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    },
    slugField({ localized: true }),
  ],
  hooks: {
    afterChange: [revalidateCaseStudy],
    afterDelete: [revalidateCaseStudyDelete],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    maxPerDoc: 20,
  },
}
