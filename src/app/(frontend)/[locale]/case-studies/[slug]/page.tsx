import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import RichText from '@/components/RichText'

import type { CaseStudy } from '@/payload-types'

import { CaseStudyArchive } from '@/components/CaseStudyArchive'
import { JsonLd } from '@/components/JsonLd'
import { CaseStudyHero } from '@/heros/CaseStudyHero'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { DEFAULT_SITE_NAME, getCachedSiteSettings } from '@/SiteSettings/getCachedSiteSettings'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { SITE_PATHS, buildLocalizedPath, getDocumentPath } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { getLocalizedDocumentPaths } from '@/utilities/getLocalizedDocumentPaths'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  const params: { locale: string; slug: string }[] = []

  for (const locale of LOCALE_CODES) {
    const caseStudies = await payload.find({
      collection: 'case-studies',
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

    for (const { slug } of caseStudies.docs) {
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

export default async function CaseStudyPage({ params: paramsPromise }: Args) {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const { isEnabled: draft } = await draftMode()
  const decodedSlug = decodeURIComponent(slug)
  const url = `${SITE_PATHS.caseStudies}/${decodedSlug}`
  const caseStudy = await queryCaseStudyBySlug({ slug: decodedSlug, locale })

  if (!caseStudy) notFound()

  const t = await getTranslations('caseStudies')
  const siteUrl = getServerSideURL()
  const settings = await getCachedSiteSettings(locale).catch(() => null)
  const siteName = settings?.siteName || DEFAULT_SITE_NAME

  const logoUrl =
    settings?.logo && typeof settings.logo === 'object' && settings.logo.url
      ? `${siteUrl}${settings.logo.url}`
      : null

  const localizedUrl = buildLocalizedPath(locale, url)
  const localizedIndexUrl = buildLocalizedPath(locale, SITE_PATHS.caseStudies)

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: caseStudy.title,
    ...(caseStudy.meta?.description || caseStudy.summary
      ? { description: caseStudy.meta?.description || caseStudy.summary }
      : {}),
    ...(caseStudy.publishedAt ? { datePublished: caseStudy.publishedAt } : {}),
    dateModified: caseStudy.updatedAt,
    ...(caseStudy.heroImage && typeof caseStudy.heroImage === 'object' && caseStudy.heroImage.url
      ? { image: `${siteUrl}${caseStudy.heroImage.url}` }
      : {}),
    about: {
      '@type': 'Organization',
      name: caseStudy.customerName,
      ...(caseStudy.website ? { url: caseStudy.website } : {}),
    },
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
      {
        '@type': 'ListItem',
        position: 2,
        name: t('breadcrumbCaseStudies'),
        item: `${siteUrl}${localizedIndexUrl}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: caseStudy.title,
        item: `${siteUrl}${localizedUrl}`,
      },
    ],
  }

  const relatedDocs =
    caseStudy.relatedCaseStudies?.filter(
      (doc): doc is CaseStudy => typeof doc === 'object' && doc !== null,
    ) ?? []

  return (
    <article className="pt-16 pb-16">
      <JsonLd schema={articleSchema} />
      <JsonLd schema={breadcrumbSchema} />

      {draft && <LivePreviewListener />}

      <CaseStudyHero caseStudy={caseStudy} />

      <div className="flex flex-col items-center gap-12 pt-8">
        {caseStudy.metrics && caseStudy.metrics.length > 0 && (
          <div className="container">
            <dl className="mx-auto grid max-w-3xl grid-cols-2 gap-6 md:grid-cols-3">
              {caseStudy.metrics.map((metric) => (
                <div key={metric.id ?? `${metric.value}-${metric.label}`}>
                  <dt className="text-sm text-muted-foreground">{metric.label}</dt>
                  <dd className="mt-1 text-2xl font-semibold md:text-3xl">{metric.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="container space-y-12">
          {caseStudy.challenge && (
            <section className="max-w-3xl mx-auto">
              <h2 className="mb-4 text-2xl font-semibold">{t('challenge')}</h2>
              <RichText className="max-w-none" data={caseStudy.challenge} enableGutter={false} />
            </section>
          )}

          {caseStudy.solution && (
            <section className="max-w-3xl mx-auto">
              <h2 className="mb-4 text-2xl font-semibold">{t('solution')}</h2>
              <RichText className="max-w-none" data={caseStudy.solution} enableGutter={false} />
            </section>
          )}

          {caseStudy.results && (
            <section className="max-w-3xl mx-auto">
              <h2 className="mb-4 text-2xl font-semibold">{t('results')}</h2>
              <RichText className="max-w-none" data={caseStudy.results} enableGutter={false} />
            </section>
          )}

          {caseStudy.testimonial?.quote && (
            <figure className="max-w-3xl mx-auto border-l-4 border-border pl-6">
              <blockquote className="text-xl md:text-2xl leading-relaxed">
                &ldquo;{caseStudy.testimonial.quote}&rdquo;
              </blockquote>
              {(caseStudy.testimonial.name || caseStudy.testimonial.role) && (
                <figcaption className="mt-4 text-sm text-muted-foreground">
                  {caseStudy.testimonial.name}
                  {caseStudy.testimonial.name && caseStudy.testimonial.role && ' — '}
                  {caseStudy.testimonial.role}
                </figcaption>
              )}
            </figure>
          )}

          {relatedDocs.length > 0 && (
            <section className="mt-12">
              <div className="container mb-8">
                <h2 className="text-2xl font-semibold">{t('relatedCaseStudies')}</h2>
              </div>
              <CaseStudyArchive caseStudies={relatedDocs} />
            </section>
          )}
        </div>
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = '' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const decodedSlug = decodeURIComponent(slug)
  const caseStudy = await queryCaseStudyBySlug({ slug: decodedSlug, locale })
  const localizedPaths = caseStudy
    ? await getLocalizedDocumentPaths('case-studies', caseStudy.id)
    : undefined

  return generateMeta({
    doc: caseStudy,
    path: getDocumentPath('case-studies', decodedSlug),
    locale,
    localizedPaths,
  })
}

const queryCaseStudyBySlug = cache(
  async ({ slug, locale }: { slug: string; locale: LocaleCode }) => {
    const { isEnabled: draft } = await draftMode()

    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'case-studies',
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
  },
)
