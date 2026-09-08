import type { Metadata } from 'next/types'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { PageHeading } from '@/components/PageLowImpactHeading'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { generateListingMeta } from '@/utilities/generateMeta'
import { SITE_PATHS, getDocumentPath } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale } from '@/i18n/locales'
import { whereHasLocalizedSlug } from '@/utilities/whereHasLocalizedSlug'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = {
  params: Promise<{ locale: string }>
}

export default async function LegalArchivePage({ params: paramsPromise }: Args) {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const t = await getTranslations('legal')
  const tCommon = await getTranslations('common')
  const payload = await getPayload({ config: configPromise })

  const legalPages = await payload.find({
    collection: 'legal',
    depth: 0,
    limit: 100,
    locale,
    fallbackLocale: false,
    overrideAccess: false,
    sort: 'title',
    where: whereHasLocalizedSlug(),
    select: {
      title: true,
      slug: true,
      effectiveDate: true,
      updatedAt: true,
    },
  })

  return (
    <section className="container pt-4 pb-16 md:pb-20">
      <Breadcrumbs
        className="mb-6"
        items={[
          { label: tCommon('home'), href: '/' },
          { label: t('title'), href: SITE_PATHS.legal },
        ]}
      />
      <PageHeading heading={t('title')} description={t('description')} />

      {legalPages.docs.length === 0 ? (
        <p className="mx-auto max-w-2xl text-center text-muted-foreground">{t('empty')}</p>
      ) : (
        <ul className="mx-auto max-w-2xl divide-y divide-border border-y border-border">
          {legalPages.docs.map((doc) => {
            if (!doc.slug) return null

            const dateSource = doc.effectiveDate || doc.updatedAt
            const dateLabel = dateSource
              ? new Date(dateSource).toLocaleDateString(locale, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
              : null

            return (
              <li key={doc.id}>
                <Link
                  href={getDocumentPath('legal', doc.slug)}
                  className="flex flex-col gap-1 py-5 transition-opacity hover:opacity-70 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span className="font-medium tracking-tight">{doc.title}</span>
                  {dateLabel && (
                    <span className="shrink-0 text-sm text-muted-foreground">
                      {doc.effectiveDate
                        ? t('effectiveAsOf', { date: dateLabel })
                        : t('updatedAt', { date: dateLabel })}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const t = await getTranslations({ locale, namespace: 'legal' })

  return generateListingMeta({
    title: t('title'),
    description: t('description'),
    path: SITE_PATHS.legal,
    locale,
    noindex: true,
  })
}
