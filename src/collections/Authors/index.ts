import type { CollectionConfig } from 'payload'

import {
  AlignFeature,
  BlockquoteFeature,
  BlocksFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
  OrderedListFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import { slugField } from 'payload'

import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { Banner } from '../../blocks/Banner/config'
import { Code } from '../../blocks/Code/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateAuthor, revalidateAuthorDelete } from './hooks/revalidateAuthor'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { COLLECTION_GROUPS } from '@/lib/collectionGroups'
import { metaRobotsFields } from '@/fields/metaRobots'

export const Authors: CollectionConfig = {
  slug: 'authors',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: COLLECTION_GROUPS.CONTENT,
    defaultColumns: ['name', 'lastName', 'profession', 'updatedAt'],
    useAsTitle: 'name',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'authors',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'authors',
        req,
      }),
  },
  defaultPopulate: {
    name: true,
    lastName: true,
    slug: true,
    profession: true,
    avatar: true,
    socials: true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'First name',
          required: true,
        },
        {
          name: 'lastName',
          type: 'text',
          label: 'Last name',
          required: true,
        },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'profession',
              type: 'text',
              localized: true,
              admin: {
                description: 'Role or title, e.g. "Staff writer" or "Guest contributor".',
              },
            },
            {
              name: 'content',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                    BlocksFeature({ blocks: [Banner, Code, MediaBlock] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                    UnorderedListFeature(),
                    OrderedListFeature(),
                    BlockquoteFeature(),
                    AlignFeature(),
                    EXPERIMENTAL_TableFeature(),
                  ]
                },
              }),
              localized: true,
            },
            {
              name: 'avatar',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'socials',
              type: 'array',
              fields: [
                {
                  name: 'platform',
                  type: 'select',
                  options: [
                    { label: 'Website', value: 'website' },
                    { label: 'LinkedIn', value: 'linkedin' },
                    { label: 'X (Twitter)', value: 'x' },
                    { label: 'GitHub', value: 'github' },
                    { label: 'Instagram', value: 'instagram' },
                    { label: 'Facebook', value: 'facebook' },
                    { label: 'YouTube', value: 'youtube' },
                    { label: 'Other', value: 'other' },
                  ],
                  required: true,
                },
                {
                  name: 'url',
                  type: 'text',
                  required: true,
                },
              ],
              labels: {
                singular: 'Social link',
                plural: 'Social links',
              },
            },
          ],
          label: 'Content',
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
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
            metaRobotsFields,
          ],
        },
      ],
    },
    slugField({
      useAsSlug: 'name',
      // Combine first + last name so authors who share a first name don't collide
      // (e.g. "Jane Doe" -> "jane-doe"). A manually edited slug is still respected.
      slugify: ({ data, valueToSlugify }) => {
        const source =
          valueToSlugify === data?.name
            ? [data?.name, data?.lastName].filter(Boolean).join(' ')
            : valueToSlugify

        return (
          source
            ?.trim()
            .replace(/ /g, '-')
            .replace(/[^\w-]+/g, '')
            .toLowerCase() || undefined
        )
      },
    }),
  ],
  hooks: {
    afterChange: [revalidateAuthor],
    afterDelete: [revalidateAuthorDelete],
  },
  timestamps: true,
}
