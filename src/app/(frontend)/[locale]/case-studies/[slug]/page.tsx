import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import RichText from '@/components/RichText'

import type { CaseStudy } from '@/payload-types'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { CaseStudyArchive } from '@/components/CaseStudyArchive'
import { CaseStudySidebar } from '@/components/CaseStudy/CaseStudySidebar'
import { CaseStudyTestimonial } from '@/components/CaseStudy/CaseStudyTestimonial'
import { JsonLd } from '@/components/JsonLd'
import { Media } from '@/components/Media'
import { generateMeta } from '@/utilities/generateMeta'
import { getAbsoluteMediaUrl } from '@/utilities/getMediaUrl'
import { getServerSideURL } from '@/utilities/getURL'
import { assemblePageStructuredData, resolveSchemaDates } from '@/utilities/structuredData'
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
  const tCommon = await getTranslations('common')
  const siteUrl = getServerSideURL()
  const settings = await getCachedSiteSettings(locale).catch(() => null)
  const siteName = settings?.siteName || DEFAULT_SITE_NAME

  const logoUrl =
    settings?.logo && typeof settings.logo === 'object'
      ? getAbsoluteMediaUrl(settings.logo.url, siteUrl)
      : null

  const localizedUrl = buildLocalizedPath(locale, url)
  const absoluteUrl = `${siteUrl}${localizedUrl}`

  const dates = resolveSchemaDates({
    publishedAt: caseStudy.publishedAt,
    createdAt: caseStudy.createdAt,
    updatedAt: caseStudy.updatedAt,
  })

  const structuredData = assemblePageStructuredData({
    pageNodes: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: caseStudy.title,
        ...(caseStudy.meta?.description || caseStudy.summary
          ? { description: caseStudy.meta?.description || caseStudy.summary }
          : {}),
        ...dates,
        ...(caseStudy.heroImage && typeof caseStudy.heroImage === 'object' && caseStudy.heroImage.url
          ? { image: getAbsoluteMediaUrl(caseStudy.heroImage.url, siteUrl) ?? undefined }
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
          '@id': absoluteUrl,
        },
      },
    ],
  })

  const relatedDocs =
    caseStudy.relatedCaseStudies?.filter(
      (doc): doc is CaseStudy => typeof doc === 'object' && doc !== null,
    ) ?? []

  const heroImage =
    caseStudy.heroImage && typeof caseStudy.heroImage === 'object' ? caseStudy.heroImage : null

  const proseClassName =
    'max-w-none prose-headings:font-medium prose-headings:tracking-tight prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground'

  const metrics = caseStudy.metrics?.filter((metric) => metric.value && metric.label) ?? []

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
            { label: t('title'), href: SITE_PATHS.caseStudies },
            { label: caseStudy.title, href: url },
          ]}
        />

        <div className="grid grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-9 col-span-12 lg:order-1 order-2 space-y-10">
            {heroImage && (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border bg-muted">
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

            <h1 className="text-3xl sm:text-4xl font-medium text-foreground tracking-tight leading-tight">
              {caseStudy.title}
            </h1>

            {metrics.length > 0 && (
              <dl
                className="grid w-full gap-3 sm:gap-4"
                style={{
                  gridTemplateColumns: `repeat(${metrics.length}, minmax(0, 1fr))`,
                }}
              >
                {metrics.map((metric) => (
                  <div
                    key={metric.id ?? `${metric.value}-${metric.label}`}
                    className="rounded-xl bg-accent-100 px-4 py-5 sm:px-5 sm:py-6"
                  >
                    <dd className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                      {metric.value}
                    </dd>
                    <dt className="mt-1.5 text-sm text-muted-foreground">{metric.label}</dt>
                  </div>
                ))}
              </dl>
            )}

            {caseStudy.challenge && (
              <section>
                <h2 className="mb-4 text-2xl font-medium tracking-tight">{t('challenge')}</h2>
                <RichText
                  className={proseClassName}
                  data={caseStudy.challenge}
                  enableGutter={false}
                />
              </section>
            )}

            {caseStudy.solution && (
              <section>
                <h2 className="mb-4 text-2xl font-medium tracking-tight">{t('solution')}</h2>
                <RichText
                  className={proseClassName}
                  data={caseStudy.solution}
                  enableGutter={false}
                />
              </section>
            )}

            {caseStudy.results && (
              <section>
                <h2 className="mb-4 text-2xl font-medium tracking-tight">{t('results')}</h2>
                <RichText className={proseClassName} data={caseStudy.results} enableGutter={false} />
              </section>
            )}

            {caseStudy.testimonial?.quote && (
              <CaseStudyTestimonial
                quote={caseStudy.testimonial.quote}
                name={caseStudy.testimonial.name}
                role={caseStudy.testimonial.role}
              />
            )}
          </div>

          <CaseStudySidebar caseStudy={caseStudy} />
        </div>
      </div>

      {relatedDocs.length > 0 && (
        <section className="mt-16 md:mt-20">
          <div className="container mb-8">
            <h2 className="text-2xl font-medium tracking-tight">{t('relatedCaseStudies')}</h2>
          </div>
          <CaseStudyArchive caseStudies={relatedDocs} />
        </section>
      )}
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
