import type { Metadata } from 'next/types'

import { BlogArchive } from '@/components/BlogArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { generateListingMeta } from '@/utilities/generateMeta'
import { POSTS_PER_PAGE, SITE_PATHS } from '@/config/site'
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

  const payload = await getPayload({ config: configPromise })

  const sanitizedPageNumber = Number(pageNumber)

  if (!Number.isInteger(sanitizedPageNumber) || sanitizedPageNumber < 1) notFound()

  // Page 1 is the canonical blog index — avoid a soft duplicate at /blog/page/1.
  if (sanitizedPageNumber === 1) redirect(SITE_PATHS.blog)

  const posts = await payload.find({
    collection: 'posts',
    depth: 2,
    limit: POSTS_PER_PAGE,
    locale,
    fallbackLocale: false,
    page: sanitizedPageNumber,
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

  return <BlogArchive posts={posts.docs} currentPage={posts.page} totalPages={posts.totalPages} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, pageNumber } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  const t = await getTranslations({ locale, namespace: 'blog' })
  const pageNum = Number(pageNumber)

  if (pageNum === 1) {
    return generateListingMeta({
      title: t('title'),
      description: t('description'),
      path: SITE_PATHS.blog,
      locale,
    })
  }

  return generateListingMeta({
    title: t('pageTitle', { pageNumber: pageNum }),
    description: t('pageDescription', { pageNumber: pageNum }),
    path: `${SITE_PATHS.blog}/page/${pageNumber}`,
    locale,
    noindex: true,
  })
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  const params: { locale: string; pageNumber: string }[] = []

  for (const locale of LOCALE_CODES) {
    const { totalDocs } = await payload.count({
      collection: 'posts',
      locale,
      fallbackLocale: false,
      overrideAccess: false,
      where: whereHasLocalizedSlug(),
    })

    const totalPages = Math.ceil(totalDocs / POSTS_PER_PAGE)

    // Start at 2 — page 1 redirects to /blog.
    for (let i = 2; i <= totalPages; i++) {
      params.push({ locale, pageNumber: String(i) })
    }
  }

  return params
}
