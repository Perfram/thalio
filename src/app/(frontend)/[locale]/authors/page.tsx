import type { Metadata } from 'next/types'

import { AuthorArchive } from '@/components/AuthorArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { generateListingMeta } from '@/utilities/generateMeta'
import { LOCALE_CODES, isSupportedLocale } from '@/i18n/locales'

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
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose max-w-none">
          <h1>{t('title')}</h1>
          <p>{t('description')}</p>
        </div>
      </div>

      <AuthorArchive authors={authors.docs} />
    </div>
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
