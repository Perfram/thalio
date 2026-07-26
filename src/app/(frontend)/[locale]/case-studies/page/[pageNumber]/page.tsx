import type { Metadata } from 'next/types'

import { CaseStudyArchive } from '@/components/CaseStudyArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { generateListingMeta } from '@/utilities/generateMeta'
import { CASE_STUDIES_PER_PAGE, SITE_PATHS } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale } from '@/i18n/locales'
import { notFound, redirect } from 'next/navigation'
import { whereHasLocalizedSlug } from '@/utilities/whereHasLocalizedSlug'

export const revalidate = 600

type Args = {
  params: Promise<{
    locale: string
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale: rawLocale, pageNumber } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const t = await getTranslations('caseStudies')
  const payload = await getPayload({ config: configPromise })

  const sanitizedPageNumber = Number(pageNumber)

  if (!Number.isInteger(sanitizedPageNumber) || sanitizedPageNumber < 1) notFound()

  // Page 1 is the canonical index — avoid a soft duplicate at /case-studies/page/1.
  if (sanitizedPageNumber === 1) redirect(SITE_PATHS.caseStudies)

  const caseStudies = await payload.find({
    collection: 'case-studies',
    depth: 1,
    limit: CASE_STUDIES_PER_PAGE,
    locale,
    fallbackLocale: false,
    page: sanitizedPageNumber,
    overrideAccess: false,
    sort: '-publishedAt',
    where: whereHasLocalizedSlug(),
  })

  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose max-w-none">
          <h1>{t('title')}</h1>
          <p>{t('description')}</p>
        </div>
      </div>

      <div className="container mb-8">
        <PageRange
          collection="case-studies"
          currentPage={caseStudies.page}
          limit={CASE_STUDIES_PER_PAGE}
          totalDocs={caseStudies.totalDocs}
        />
      </div>

      <CaseStudyArchive caseStudies={caseStudies.docs} />

      <div className="container">
        {caseStudies?.page && caseStudies?.totalPages > 1 && (
          <Pagination
            basePath={SITE_PATHS.caseStudies}
            page={caseStudies.page}
            totalPages={caseStudies.totalPages}
          />
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, pageNumber } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const t = await getTranslations({ locale, namespace: 'caseStudies' })
  const pageNum = Number(pageNumber)

  if (pageNum === 1) {
    return generateListingMeta({
      title: t('title'),
      description: t('description'),
      path: SITE_PATHS.caseStudies,
      locale,
    })
  }

  return generateListingMeta({
    title: t('pageTitle', { pageNumber: pageNum }),
    description: t('pageDescription', { pageNumber: pageNum }),
    path: `${SITE_PATHS.caseStudies}/page/${pageNumber}`,
    locale,
  })
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  const params: { locale: string; pageNumber: string }[] = []

  for (const locale of LOCALE_CODES) {
    const { totalDocs } = await payload.count({
      collection: 'case-studies',
      locale,
      overrideAccess: false,
      where: whereHasLocalizedSlug(),
    })

    const totalPages = Math.ceil(totalDocs / CASE_STUDIES_PER_PAGE)

    // Start at 2 — page 1 redirects to /case-studies.
    for (let i = 2; i <= totalPages; i++) {
      params.push({ locale, pageNumber: String(i) })
    }
  }

  return params
}
