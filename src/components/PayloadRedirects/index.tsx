import type React from 'react'
import type { Author, CaseStudy, Page, Post } from '@/payload-types'

import { getCachedDocumentById } from '@/utilities/getDocument'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { buildLocalizedPath, getDocumentPath } from '@/config/site'
import type { LocaleCode } from '@/i18n/locales'
import { notFound, redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'

interface Props {
  disableNotFound?: boolean
  /** Unprefixed path (without the locale segment), e.g. '/about'. */
  url: string
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, url }) => {
  const locale = (await getLocale()) as LocaleCode
  const redirects = await getCachedRedirects(locale)()

  const redirectItem = redirects.find((redirect) => redirect.from === url)

  if (redirectItem) {
    if (redirectItem.to?.url) {
      redirect(redirectItem.to.url)
    }

    let redirectUrl = ''

    const collection = redirectItem.to?.reference?.relationTo
    const value = redirectItem.to?.reference?.value

    if (collection) {
      if (typeof value === 'string' || typeof value === 'number') {
        const document = (await getCachedDocumentById(collection, value, locale)()) as
          | Page
          | Post
          | Author
          | CaseStudy
        redirectUrl = getDocumentPath(collection, document?.slug)
      } else {
        redirectUrl = getDocumentPath(
          collection,
          typeof value === 'object' ? value?.slug : undefined,
        )
      }
    }

    if (redirectUrl) redirect(buildLocalizedPath(locale, redirectUrl))
  }

  if (disableNotFound) return null

  notFound()
}
