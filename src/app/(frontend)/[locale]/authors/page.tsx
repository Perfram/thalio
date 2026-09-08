import type { Metadata } from 'next/types'

import { AuthorArchive } from '@/components/AuthorArchive'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { generateListingMeta } from '@/utilities/generateMeta'
import { SITE_PATHS } from '@/config/site'
import { LOCALE_CODES, isSupportedLocale } from '@/i18n/locales'
import { PageHeading } from '@/components/PageLowImpactHeading'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = {
  params: Promise<{ locale: string }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const t = await getTranslations('authors')
  const tCommon = await getTranslations('common')
  const payload = await getPayload({ config: configPromise })

  const authors = await payload.find({
    collection: 'authors',
    depth: 1,
    limit: 1000,
    locale,
    fallbackLocale: false,
    overrideAccess: false,
    pagination: false,
    sort: 'name',
    select: {
      slug: true,
      name: true,
      lastName: true,
      profession: true,
      description: true,
      avatar: true,
    },
  })

  return (
    <section className="container pt-4">
      <Breadcrumbs
        className="mb-6"
        items={[
          { label: tCommon('home'), href: '/' },
          { label: t('breadcrumbAuthors'), href: SITE_PATHS.authors },
        ]}
      />
      <PageHeading heading={t('title')} description={t('description')} />

      <AuthorArchive authors={authors.docs} />
    </section>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const t = await getTranslations({ locale, namespace: 'authors' })

  return generateListingMeta({
    title: t('title'),
    description: t('description'),
    path: '/authors',
    locale,
  })
}
