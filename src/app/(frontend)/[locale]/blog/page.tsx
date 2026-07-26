import type { Metadata } from 'next/types'

import { BlogArchive } from '@/components/BlogArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { generateListingMeta } from '@/utilities/generateMeta'
import { POSTS_PER_PAGE, SITE_PATHS } from '@/config/site'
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

  const payload = await getPayload({ config: configPromise })

  const posts = await payload.find({
    collection: 'posts',
    depth: 2,
    limit: POSTS_PER_PAGE,
    locale,
    fallbackLocale: false,
    overrideAccess: false,
    sort: '-publishedAt',
    where: whereHasLocalizedSlug(),
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
      publishedAt: true,
      authors: true,
      heroImage: true,
    },
  })

  return (
    <BlogArchive
      posts={posts.docs}
      showFeatured
      currentPage={posts.page}
      totalPages={posts.totalPages}
    />
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const t = await getTranslations({ locale, namespace: 'blog' })

  return generateListingMeta({
    title: t('title'),
    description: t('description'),
    path: SITE_PATHS.blog,
    locale,
  })
}
