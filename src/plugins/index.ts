import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@whatworks/payload-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin, type Field } from 'payload'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { phoneField } from '@/blocks/Form/Phone/field'
import { submissionDataJsonField } from '@/components/FormSubmissionDataField/field'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { CaseStudy, Legal, Page, Post } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { COLLECTION_GROUPS } from '@/lib/collectionGroups'
import { buildLocalizedPath, getDocumentPath } from '@/config/site'
import { isSupportedLocale } from '@/i18n/locales'
import { redirectsConfig } from '@/redirects.config'

const generateTitle: GenerateTitle<Post | Page | CaseStudy | Legal> = ({ doc }) => {
  // Bare title only — the frontend appends the site name once in generateMeta.
  return doc?.title || ''
}

const generateURL: GenerateURL<Post | Page | CaseStudy | Legal> = ({
  doc,
  collectionSlug,
  locale,
}) => {
  const url = getServerSideURL()

  if (!doc?.slug) return url
  const path = getDocumentPath(collectionSlug ?? 'pages', doc.slug)
  return `${url}${isSupportedLocale(locale) ? buildLocalizedPath(locale, path) : path}`
}

/** Unprefixed public path for a referenced document (locale applied at serve time). */
const documentPath =
  (collection: 'pages' | 'posts' | 'authors' | 'case-studies' | 'legal') =>
  ({ doc }: { doc: { slug?: string | null } }) =>
    getDocumentPath(collection, doc.slug)

export const plugins: Plugin[] = [
  redirectsPlugin({
    ...redirectsConfig,
    localized: true,
    collections: {
      pages: {
        path: documentPath('pages'),
        select: { slug: true },
      },
      posts: {
        path: documentPath('posts'),
        select: { slug: true },
      },
      authors: {
        path: documentPath('authors'),
        select: { slug: true },
      },
      'case-studies': {
        path: documentPath('case-studies'),
        select: { slug: true },
      },
      legal: {
        path: documentPath('legal'),
        select: { slug: true },
      },
    },
    overrides: ({ collection }) => ({
      ...collection,
      admin: {
        ...collection.admin,
        group: COLLECTION_GROUPS.TOOLS,
      },
    }),
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
      phone: phoneField,
    },
    formOverrides: {
      admin: {
        group: COLLECTION_GROUPS.TOOLS,
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
    formSubmissionOverrides: {
      admin: {
        group: COLLECTION_GROUPS.TOOLS,
      },
      fields: ({ defaultFields }): Field[] => [
        ...defaultFields.map((field): Field => {
          if ('name' in field && field.name === 'submissionData') {
            return {
              ...field,
              admin: {
                ...field.admin,
                hidden: true,
              },
            } as Field
          }
          return field
        }),
        submissionDataJsonField,
      ],
    },
  }),
  searchPlugin({
    collections: ['pages', 'posts', 'case-studies', 'legal'],
    localize: true,
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
      admin: {
        group: COLLECTION_GROUPS.TOOLS,
      },
    },
  }),
]
