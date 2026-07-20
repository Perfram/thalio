import type { Metadata } from 'next'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { JsonLd } from '@/components/JsonLd'
import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { buildLocalizedPath } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  const params: { locale: string; slug: string }[] = []

  for (const locale of LOCALE_CODES) {
    const posts = await payload.find({
      collection: 'posts',
      draft: false,
      limit: 1000,
      locale,
      overrideAccess: false,
      pagination: false,
      select: {
        slug: true,
      },
    })

    for (const { slug } of posts.docs) {
      params.push({ locale, slug })
    }
  }

  return params
}

type Args = {
  params: Promise<{
    locale: string
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const { isEnabled: draft } = await draftMode()
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/blog/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug, locale })

  if (!post) return <PayloadRedirects url={url} />

  const t = await getTranslations('blog')
  const siteUrl = getServerSideURL()
  const settings = await getCachedSiteSettings(locale).catch(() => null)
  const siteName = settings?.siteName || DEFAULT_SITE_NAME

  const logoUrl =
    settings?.logo && typeof settings.logo === 'object' && settings.logo.url
      ? `${siteUrl}${settings.logo.url}`
      : null

  const authorDocs =
    post.authors?.filter((a): a is Exclude<typeof a, number> => typeof a === 'object') ?? []

  const localizedUrl = buildLocalizedPath(locale, url)
  const localizedBlogUrl = buildLocalizedPath(locale, '/blog')

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    ...(post.meta?.description ? { description: post.meta.description } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    dateModified: post.updatedAt,
    ...(post.heroImage && typeof post.heroImage === 'object' && post.heroImage.url
      ? { image: `${siteUrl}${post.heroImage.url}` }
      : {}),
    author: authorDocs.map((author) => ({
      '@type': 'Person',
      name: [author.name, author.lastName].filter(Boolean).join(' '),
      url: `${siteUrl}${buildLocalizedPath(locale, `/authors/${author.slug}`)}`,
    })),
    publisher: {
      '@type': 'Organization',
      name: siteName,
      url: siteUrl,
      ...(logoUrl ? { logo: { '@type': 'ImageObject', url: logoUrl } } : {}),
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}${localizedUrl}`,
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('breadcrumbHome'), item: siteUrl },
      { '@type': 'ListItem', position: 2, name: t('breadcrumbBlog'), item: `${siteUrl}${localizedBlogUrl}` },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${siteUrl}${localizedUrl}`,
      },
    ],
  }

  return (
    <article className="pt-16 pb-16">
      <JsonLd schema={articleSchema} />
      <JsonLd schema={breadcrumbSchema} />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <PostHero post={post} />

      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container">
          <RichText className="max-w-3xl mx-auto" data={post.content} enableGutter={false} />
          {post.relatedPosts && post.relatedPosts.length > 0 && (
            <RelatedPosts
              className="mt-12 max-w-208 lg:grid lg:grid-cols-subgrid col-start-1 col-span-3 grid-rows-[2fr]"
              docs={post.relatedPosts.filter((post) => typeof post === 'object')}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug, locale })

  const base = await generateMeta({ doc: post, path: `/blog/${decodedSlug}`, locale })

  const authorDocs =
    post?.authors?.filter((a): a is Exclude<typeof a, number> => typeof a === 'object') ?? []

  const siteUrl = getServerSideURL()
  const authorUrls = authorDocs.map(
    (a) => `${siteUrl}${buildLocalizedPath(locale, `/authors/${a.slug}`)}`,
  )

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      ...(post?.publishedAt ? { publishedTime: post.publishedAt } : {}),
      modifiedTime: post?.updatedAt,
      ...(authorUrls.length > 0 ? { authors: authorUrls } : {}),
    },
  }
}

const queryPostBySlug = cache(async ({ slug, locale }: { slug: string; locale: LocaleCode }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    locale,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
