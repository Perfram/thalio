import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { HomeHero } from '@/heros/HomeHero'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { LOCALE_CODES, isSupportedLocale, type LocaleCode } from '@/i18n/locales'
import { getLocalizedDocumentPaths } from '@/utilities/getLocalizedDocumentPaths'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })

  const params: { locale: string; slug: string }[] = []

  for (const locale of LOCALE_CODES) {
    const pages = await payload.find({
      collection: 'pages',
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

    for (const { slug } of pages.docs) {
      if (!slug || slug === 'home') continue
      params.push({ locale, slug })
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

export default async function Page({ params: paramsPromise }: Args) {
  const { locale: rawLocale, slug = 'home' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  setRequestLocale(locale)

  const { isEnabled: draft } = await draftMode()
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  if (!page) notFound()

  const { hero, layout } = page

  return (
    <div className={decodedSlug === 'home' ? 'pb-24' : 'pt-16 pb-24'}>
      {draft && <LivePreviewListener />}

      {decodedSlug === 'home' ? <HomeHero /> : <RenderHero {...hero} />}
      <RenderBlocks blocks={layout} />
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: rawLocale, slug = 'home' } = await paramsPromise
  const locale = isSupportedLocale(rawLocale) ? rawLocale : LOCALE_CODES[0]
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
    locale,
  })

  const path = decodedSlug === 'home' ? '/' : `/${decodedSlug}`
  const localizedPaths = page ? await getLocalizedDocumentPaths('pages', page.id) : undefined
  return generateMeta({ doc: page, path, locale, localizedPaths })
}

const queryPageBySlug = cache(async ({ slug, locale }: { slug: string; locale: LocaleCode }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    locale,
    fallbackLocale: false,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
