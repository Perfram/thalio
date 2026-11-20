import type { CollectionConfig, ImageUploadFormatOptions } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { COLLECTION_GROUPS } from '@/lib/collectionGroups'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Shared Sharp WebP settings applied both to the master upload and every
 * generated responsive size so files served directly from Supabase CDN are
 * always WebP-encoded once (no double compression, fast Sharp `effort: 4`).
 */
const webpFormatOptions: ImageUploadFormatOptions = {
  format: 'webp',
  options: {
    quality: 82,
    effort: 4,
  },
}

const ALLOWED_MEDIA_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'video/mp4',
  'video/webm',
]

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: COLLECTION_GROUPS.CONTENT,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      required: true,
      admin: {
        description:
          'Describe the image for screen readers and SEO. For purely decorative images, a short label is fine.',
      },
    },
    {
      name: 'caption',
      type: 'richText',
      localized: true,
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    // Local disk when R2_BUCKET and S3_BUCKET are unset. payload.config.ts switches this
    // collection to S3 / Supabase / R2 once a bucket is configured.
    staticDir: path.resolve(dirname, '../../public/media'),
    mimeTypes: ALLOWED_MEDIA_MIME_TYPES,
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    resizeOptions: {
      withoutEnlargement: true,
    },
    formatOptions: webpFormatOptions,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        withoutEnlargement: true,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
        withoutEnlargement: true,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'small',
        width: 600,
        withoutEnlargement: true,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'medium',
        width: 900,
        withoutEnlargement: true,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'large',
        width: 1400,
        withoutEnlargement: true,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'xlarge',
        width: 1920,
        withoutEnlargement: true,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
        withoutEnlargement: true,
        formatOptions: webpFormatOptions,
      },
    ],
  },
}
