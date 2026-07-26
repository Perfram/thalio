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
import { whereHasLocalizedSlug } from '@/utilities/whereHasLocalizedSlug'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = {
  params: Promise<{ locale: string }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const t = await getTranslations('caseStudies')
  const payload = await getPayload({ config: configPromise })

  const caseStudies = await payload.find({
    collection: 'case-studies',
    depth: 1,
    limit: CASE_STUDIES_PER_PAGE,
    locale,
    fallbackLocale: false,
    overrideAccess: false,
    sort: '-publishedAt',
    where: whereHasLocalizedSlug(),
    select: {
      title: true,
      slug: true,
      summary: true,
      customerName: true,
      location: true,
      centerType: true,
      customerLogo: true,
      heroImage: true,
      metrics: true,
      meta: true,
    },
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
        {caseStudies.totalPages > 1 && caseStudies.page && (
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
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const t = await getTranslations({ locale, namespace: 'caseStudies' })

  return generateListingMeta({
    title: t('title'),
    description: t('description'),
    path: SITE_PATHS.caseStudies,
    locale,
  })
}
