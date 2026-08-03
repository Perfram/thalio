import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import RichText from '@/components/RichText'

import type { Legal } from '@/payload-types'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { buildLocalizedPath, getDocumentPath, SITE_PATHS } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { getLocalizedDocumentPaths } from '@/utilities/getLocalizedDocumentPaths'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  const params: { locale: string; slug: string }[] = []

  for (const locale of LOCALE_CODES) {
    const legalPages = await payload.find({
      collection: 'legal',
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

    for (const { slug } of legalPages.docs) {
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

export default async function LegalPage({ params: paramsPromise }: Args) {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const { isEnabled: draft } = await draftMode()
  const decodedSlug = decodeURIComponent(slug)
  const url = getDocumentPath('legal', decodedSlug)
  const legalPage = await queryLegalBySlug({ slug: decodedSlug, locale })

  if (!legalPage) notFound()

  const t = await getTranslations('legal')
  const tCommon = await getTranslations('common')
  const siteUrl = getServerSideURL()
  const settings = await getCachedSiteSettings(locale).catch(() => null)
  const siteName = settings?.siteName || DEFAULT_SITE_NAME

  const logoUrl =
    settings?.logo && typeof settings.logo === 'object' && settings.logo.url
      ? `${siteUrl}${settings.logo.url}`
      : null

  const localizedUrl = buildLocalizedPath(locale, url)
  const absoluteUrl = `${siteUrl}${localizedUrl}`

  const effectiveDate = legalPage.effectiveDate
    ? new Date(legalPage.effectiveDate).toLocaleDateString(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: legalPage.title,
    ...(legalPage.meta?.description ? { description: legalPage.meta.description } : {}),
    ...(legalPage.effectiveDate ? { datePublished: legalPage.effectiveDate } : {}),
    dateModified: legalPage.updatedAt,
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

  return (
    <article className="py-10 md:py-16">
      <JsonLd schema={webPageSchema} />

      {draft && <LivePreviewListener />}

      <div className="container">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: tCommon('home'), href: '/' },
            { label: t('title'), href: SITE_PATHS.legal },
            { label: legalPage.title, href: url },
          ]}
        />

        <div className="mx-auto max-w-3xl">
          <header className="mb-10 space-y-3">
            <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
              {legalPage.title}
            </h1>
            {effectiveDate && (
              <p className="text-sm text-muted-foreground">
                {t('effectiveAsOf', { date: effectiveDate })}
              </p>
            )}
          </header>

          <RichText
            className="max-w-none prose-headings:font-medium prose-headings:tracking-tight prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground"
            data={legalPage.content}
            enableGutter={false}
          />
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const decodedSlug = decodeURIComponent(slug)
  const legalPage = await queryLegalBySlug({ slug: decodedSlug, locale })
  const localizedPaths = legalPage
    ? await getLocalizedDocumentPaths('legal', legalPage.id)
    : undefined

  return generateMeta({
    doc: legalPage,
    path: getDocumentPath('legal', decodedSlug),
    locale,
    localizedPaths,
  })
}

const queryLegalBySlug = cache(async ({ slug, locale }: { slug: string; locale: LocaleCode }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'legal',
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

  return (result.docs?.[0] as Legal | undefined) || null
})
