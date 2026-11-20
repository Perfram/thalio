import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { RenderHero } from '@/heros/RenderHero'
import { buildLocalizedPath, getDocumentPath } from '@/config/site'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { getAbsoluteMediaUrl } from '@/utilities/getMediaUrl'
import { assemblePageStructuredData, generateWebPage } from '@/utilities/structuredData'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { getLocalizedDocumentPaths } from '@/utilities/getLocalizedDocumentPaths'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  const params: { locale: string; slug: string }[] = []

  for (const locale of LOCALE_CODES) {
    const pages = await payload.find({
      collection: 'pages',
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

    for (const { slug } of pages.docs) {
      if (!slug || slug === 'home') continue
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

export default async function Page({ params: paramsPromise }: Args) {
  const { locale: rawLocale, slug = 'home' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const { isEnabled: draft } = await draftMode()
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)

  const page: RequiredDataFromCollectionSlug<'pages'> | null = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  if (!page) notFound()

  const { hero, layout } = page
  const isHome = decodedSlug === 'home'
  const path = getDocumentPath('pages', decodedSlug)
  const siteUrl = getServerSideURL()
  const absoluteUrl = `${siteUrl}${buildLocalizedPath(locale, path)}`
  const settings = await getCachedSiteSettings(locale).catch(() => null)
  const siteName = settings?.siteName || DEFAULT_SITE_NAME
  const logoUrl =
    settings?.logo && typeof settings.logo === 'object'
      ? getAbsoluteMediaUrl(settings.logo.url, siteUrl)
      : null

  const tCommon = await getTranslations('common')

  // CMS pages use WebPage — not Article. Pass block generators through
  // assemblePageStructuredData's blockNodes so Article duplicates are stripped.
  const structuredData = assemblePageStructuredData({
    pageNodes: [
      generateWebPage({
        name: page.title,
        description: page.meta?.description,
        url: absoluteUrl,
        publishedAt: page.publishedAt,
        createdAt: page.createdAt,
        updatedAt: page.updatedAt,
        publisher: {
          name: siteName,
          url: siteUrl,
          logoUrl,
        },
      }),
    ],
  })

  const effectiveHero: typeof hero =
    isHome && (!hero?.type || hero.type === 'none')
      ? { ...hero, type: 'homeHero' }
      : hero
  const isFullBleedHero =
    isHome || effectiveHero?.type === 'homeHero' || effectiveHero?.type === 'highImpact'

  return (
    <div className={isFullBleedHero ? 'pb-24' : 'pt-4 pb-24'}>
      {structuredData.map((schema, index) => (
        <JsonLd key={index} schema={schema} />
      ))}

      {draft && <LivePreviewListener />}

      {!isFullBleedHero && (
        <div className="container mb-6">
          <Breadcrumbs
            items={[
              { label: tCommon('home'), href: '/' },
              { label: page.title, href: path },
            ]}
          />
        </div>
      )}

      <RenderHero {...effectiveHero} />
      <RenderBlocks blocks={layout} />
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = 'home' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  const path = decodedSlug === 'home' ? '/' : `/${decodedSlug}`
  const localizedPaths = page ? await getLocalizedDocumentPaths('pages', page.id) : undefined
  return generateMeta({ doc: page, path, locale, localizedPaths })
}

const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: LocaleCode }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    locale,
    fallbackLocale: false,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
