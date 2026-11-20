import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import RichText from '@/components/RichText'

import type { Post } from '@/payload-types'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { Media } from '@/components/Media'
import { PostSidebar } from '@/components/Post/PostSidebar'
import { PreferredSource } from '@/components/Post/PreferredSource'
import { ShareButtons } from '@/components/Post/ShareButtons'
import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import { getAbsoluteMediaUrl } from '@/utilities/getMediaUrl'
import { getServerSideURL } from '@/utilities/getURL'
import { getPreferredSourceDeeplink } from '@/utilities/preferredSource'
import { assemblePageStructuredData, resolveSchemaDates } from '@/utilities/structuredData'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { SITE_PATHS, buildLocalizedPath } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { getLocalizedDocumentPaths } from '@/utilities/getLocalizedDocumentPaths'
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
      fallbackLocale: false,
      overrideAccess: false,
      pagination: false,
      select: {
        slug: true,
      },
    })

    for (const { slug } of posts.docs) {
      if (slug) params.push({ locale, slug })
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

  if (!post) notFound()

  const t = await getTranslations('blog')
  const tCommon = await getTranslations('common')
  const siteUrl = getServerSideURL()
  const settings = await getCachedSiteSettings(locale).catch(() => null)
  const siteName = settings?.siteName || DEFAULT_SITE_NAME

  const logoUrl =
    settings?.logo && typeof settings.logo === 'object'
      ? getAbsoluteMediaUrl(settings.logo.url, siteUrl)
      : null

  const authorDocs =
    post.authors?.filter((a): a is Exclude<typeof a, number> => typeof a === 'object') ?? []

  const localizedUrl = buildLocalizedPath(locale, url)
  const absoluteUrl = `${siteUrl}${localizedUrl}`
  const headings = extractHeadings(post.content)

  const dates = resolveSchemaDates({
    publishedAt: post.publishedAt,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  })

  const structuredData = assemblePageStructuredData({
    pageNodes: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        ...(post.meta?.description ? { description: post.meta.description } : {}),
        ...dates,
        ...(post.heroImage && typeof post.heroImage === 'object' && post.heroImage.url
          ? { image: getAbsoluteMediaUrl(post.heroImage.url, siteUrl) ?? undefined }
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
      },
    ],
  })

  const heroImage = post.heroImage && typeof post.heroImage === 'object' ? post.heroImage : null

  return (
    <article className="pt-4 pb-10 md:pb-16">
      {structuredData.map((schema, index) => (
        <JsonLd key={index} schema={schema} />
      ))}

      {draft && <LivePreviewListener />}

      <div className="container">
        <Breadcrumbs
          className="mb-6"
          items={[
            { label: tCommon('home'), href: '/' },
            { label: t('breadcrumbBlog'), href: SITE_PATHS.blog },
            { label: post.title, href: url },
          ]}
        />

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

            <PreferredSource
              className="mt-10"
              siteName={siteName}
              locale={locale}
              deeplinkUrl={getPreferredSourceDeeplink(siteUrl)}
            />

            <div className="mt-6 lg:hidden">
              <ShareButtons url={absoluteUrl} title={post.title} />
            </div>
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
  const localizedPaths = post ? await getLocalizedDocumentPaths('posts', post.id) : undefined

  const base = await generateMeta({
    doc: post,
    path: `/blog/${decodedSlug}`,
    locale,
    localizedPaths,
  })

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
    fallbackLocale: false,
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
