import { resolveSchemaDates } from './dates'
import type { JsonLdNode } from './types'

type PublisherArgs = {
  name: string
  url: string
  logoUrl?: string | null
}

/**
 * Page-level WebPage JSON-LD for CMS pages.
 * Prefer this over Article for marketing/content pages assembled from blocks.
 */
export function generateWebPage(args: {
  name: string
  description?: string | null
  url: string
  publishedAt?: string | Date | null
  createdAt?: string | Date | null
  updatedAt?: string | Date | null
  publisher?: PublisherArgs
}): JsonLdNode {
  const dates = resolveSchemaDates({
    publishedAt: args.publishedAt,
    createdAt: args.createdAt,
    updatedAt: args.updatedAt,
  })

  const publisher = args.publisher
    ? {
        '@type': 'Organization',
        name: args.publisher.name,
        url: args.publisher.url,
        ...(args.publisher.logoUrl
          ? { logo: { '@type': 'ImageObject', url: args.publisher.logoUrl } }
          : {}),
      }
    : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: args.name,
    ...(args.description ? { description: args.description } : {}),
    ...dates,
    ...(publisher ? { publisher } : {}),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': args.url,
    },
  }
}
