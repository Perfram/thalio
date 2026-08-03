import type { Metadata } from 'next'

import { CollectionArchive } from '@/components/CollectionArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { cache } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import type { Author } from '@/payload-types'

import { JsonLd } from '@/components/JsonLd'
import { AuthorHero } from '@/heros/AuthorHero'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { buildLocalizedPath } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { whereHasLocalizedSlug } from '@/utilities/whereHasLocalizedSlug'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const authors = await payload.find({
    collection: 'authors',
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  return LOCALE_CODES.flatMap((locale) =>
    authors.docs.filter((a) => a.slug).map(({ slug }) => ({ locale, slug })),
  )
}

type Args = {
  params: Promise<{
    locale: string
    slug?: string
  }>
}

export default async function AuthorPage({ params: paramsPromise }: Args) {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const decodedSlug = decodeURIComponent(slug)
  const url = '/authors/' + decodedSlug
  const author = await queryAuthorBySlug({ slug: decodedSlug, locale })

  if (!author) notFound()

  const posts = await queryPostsByAuthor({ authorId: author.id, locale })
  const t = await getTranslations('authors')
  const siteUrl = getServerSideURL()
  const localizedUrl = buildLocalizedPath(locale, url)
  const localizedIndexUrl = buildLocalizedPath(locale, '/authors')

  const personSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: getAuthorDisplayName(author),
    url: `${siteUrl}${localizedUrl}`,
    ...(author.profession ? { jobTitle: author.profession } : {}),
    ...(author.description ? { description: author.description } : {}),
    ...(author.avatar && typeof author.avatar === 'object' && author.avatar.url
      ? { image: `${siteUrl}${author.avatar.url}` }
      : {}),
    ...(author.socials && author.socials.length > 0
      ? { sameAs: author.socials.map((s) => s.url) }
      : {}),
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('breadcrumbHome'), item: siteUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: t('breadcrumbAuthors'),
        item: `${siteUrl}${localizedIndexUrl}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: getAuthorDisplayName(author),
        item: `${siteUrl}${localizedUrl}`,
      },
    ],
  }

  return (
    <article className="pb-24">
      <JsonLd schema={personSchema} />
      <JsonLd schema={breadcrumbSchema} />

      <LivePreviewListener />

      <AuthorHero author={author} />

      {posts.length > 0 && (
        <div className="container pt-8">
          <h2 className="text-2xl font-semibold mb-8">
            {t('postsBy', { name: getAuthorDisplayName(author) })}
          </h2>
          <CollectionArchive posts={posts} />
        </div>
      )}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const decodedSlug = decodeURIComponent(slug)
  const author = await queryAuthorBySlug({ slug: decodedSlug, locale })

  // Author slugs aren't localized — shared path is enough for hreflang.
  return generateMeta({ doc: author, path: `/authors/${decodedSlug}`, locale })
}

const queryAuthorBySlug = cache(async ({ slug, locale }: { slug: string; locale: LocaleCode }) => {
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'authors',
    depth: 1,
    limit: 1,
    locale,
    fallbackLocale: false,
    overrideAccess: false,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})

const queryPostsByAuthor = cache(
  async ({ authorId, locale }: { authorId: Author['id']; locale: LocaleCode }) => {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'posts',
      depth: 2,
      // Cap author profile listings; prolific authors would warrant a dedicated
      // paginated route rather than an unbounded fetch.
      limit: 50,
      locale,
      fallbackLocale: false,
      overrideAccess: false,
      sort: '-publishedAt',
      where: whereHasLocalizedSlug({
        _status: { equals: 'published' },
        authors: {
          contains: authorId,
        },
      }),
      select: {
        title: true,
        slug: true,
        categories: true,
        publishedAt: true,
        authors: true,
        heroImage: true,
        meta: {
          image: true,
          description: true,
        },
      },
    })

    return result.docs
  },
)
