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
import { Media } from '@/components/Media'
import { PostSidebar } from '@/components/Post/PostSidebar'
import { ShareButtons } from '@/components/Post/ShareButtons'
import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { buildLocalizedPath } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { extractHeadings } from '@/utilities/extractHeadings'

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
  const absoluteUrl = `${siteUrl}${localizedUrl}`
  const headings = extractHeadings(post.content)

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
      '@id': absoluteUrl,
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('breadcrumbHome'), item: siteUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: t('breadcrumbBlog'),
        item: `${siteUrl}${localizedBlogUrl}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: absoluteUrl,
      },
    ],
  }

  const heroImage = post.heroImage && typeof post.heroImage === 'object' ? post.heroImage : null

  return (
    <article className="py-10 md:py-16">
      <JsonLd schema={articleSchema} />
      <JsonLd schema={breadcrumbSchema} />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <div className="container">
        <PostHero post={post} />

        <div className="grid grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-9 col-span-12 lg:order-1 order-2">
            {heroImage && (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-8 border border-border bg-muted">
                <Media
                  resource={heroImage}
                  fill
                  priority
                  htmlElement={null}
                  imgClassName="object-cover"
                  pictureClassName="absolute inset-0"
                  size="(max-width: 1024px) 100vw, 75vw"
                />
              </div>
            )}

            <RichText
              className="max-w-none prose-headings:font-medium prose-headings:tracking-tight prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground"
              data={post.content}
              enableGutter={false}
              headingAnchors
            />

            <div className="mt-10 lg:hidden">
              <ShareButtons url={absoluteUrl} title={post.title} />
            </div>

            {post.relatedPosts && post.relatedPosts.length > 0 && (
              <RelatedPosts
                className="mt-12"
                docs={post.relatedPosts.filter((related) => typeof related === 'object')}
              />
            )}
          </div>

          <PostSidebar headings={headings} shareUrl={absoluteUrl} title={post.title} />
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
