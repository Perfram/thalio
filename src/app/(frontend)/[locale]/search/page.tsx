import type { Metadata } from 'next/types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Search } from '@/search/Component'
import { SearchResults } from '@/search/Results'
import { generateListingMeta } from '@/utilities/generateMeta'
import { LOCALE_CODES, isSupportedLocale } from '@/i18n/locales'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    q: string
  }>
}
export default async function Page({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: Args) {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const { q: query } = await searchParamsPromise
  const t = await getTranslations('search')
  const tCommon = await getTranslations('common')
  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'search',
    depth: 0,
    limit: 12,
    locale,
    fallbackLocale: false,
    select: {
      title: true,
      slug: true,
      doc: true,
    },
    overrideAccess: true,
    // pagination: false reduces overhead if you don't need totalDocs
    pagination: false,
    ...(query
      ? {
          where: {
            or: [
              {
                title: {
                  like: query,
                },
              },
              {
                'meta.description': {
                  like: query,
                },
              },
              {
                'meta.title': {
                  like: query,
                },
              },
              {
                slug: {
                  like: query,
                },
              },
            ],
          },
        }
      : {}),
  })

  return (
    <div className="pt-4 pb-24">
      <div className="container mb-16">
        <Breadcrumbs
          className="mb-6"
          items={[
            { label: tCommon('home'), href: '/' },
            { label: t('title'), href: '/search' },
          ]}
        />
        <div className="prose max-w-none text-center">
          <h1 className="mb-8 lg:mb-16">{t('title')}</h1>

          <div className="max-w-200 mx-auto">
            <Search />
          </div>
        </div>
      </div>

      {posts.totalDocs > 0 ? (
        <div className="container max-w-3xl">
          <SearchResults results={posts.docs} />
        </div>
      ) : (
        <div className="container">{t('noResults')}</div>
      )}
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const t = await getTranslations({ locale, namespace: 'search' })

  // Internal search result pages are intentionally excluded from indexing.
  return generateListingMeta({
    title: t('title'),
    description: t('description'),
    path: '/search',
    locale,
    noindex: true,
  })
}
