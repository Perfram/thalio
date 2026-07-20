import { formatDateTime } from '@/utilities/formatDateTime'
import React from 'react'
import { getLocale, getTranslations } from 'next-intl/server'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { Link } from '@/i18n/navigation'
import { getDocumentPath } from '@/config/site'
import { getAuthorDisplayName } from '@/utilities/formatAuthors'
import type { LocaleCode } from '@/i18n/locales'

export const PostHero: React.FC<{
  post: Post
}> = async ({ post }) => {
  const { authors, categories, heroImage, publishedAt, title } = post
  const locale = (await getLocale()) as LocaleCode
  const tCommon = await getTranslations('common')
  const tAuthors = await getTranslations('authors')

  const authorDocs =
    authors?.filter(
      (author): author is Exclude<typeof author, number> => typeof author === 'object',
    ) ?? []

  const hasAuthors = authorDocs.length > 0

  return (
    <div className="relative -mt-[10.4rem] flex items-end">
      <div className="container z-10 relative lg:grid lg:grid-cols-[1fr_48rem_1fr] text-white pb-8">
        <div className="col-start-1 col-span-1 md:col-start-2 md:col-span-2">
          <div className="uppercase text-sm mb-6">
            {categories?.map((category, index) => {
              if (typeof category === 'object' && category !== null) {
                const { title: categoryTitle } = category

                const titleToUse = categoryTitle || tCommon('untitledCategory')

                const isLast = index === categories.length - 1

                return (
                  <React.Fragment key={index}>
                    {titleToUse}
                    {!isLast && <React.Fragment>, &nbsp;</React.Fragment>}
                  </React.Fragment>
                )
              }
              return null
            })}
          </div>

          <div className="">
            <h1 className="mb-6 text-3xl md:text-5xl lg:text-6xl">{title}</h1>
          </div>

          <div className="flex flex-col md:flex-row gap-4 md:gap-16">
            {hasAuthors && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <p className="text-sm">{tAuthors('author')}</p>

                  <p>
                    {authorDocs.map((author, index) => {
                      const name = getAuthorDisplayName(author)
                      if (!name) return null

                      const isLast = index === authorDocs.length - 1
                      const separator =
                        index === 0
                          ? ''
                          : isLast && authorDocs.length > 1
                            ? ` ${tAuthors('and')} `
                            : ', '

                      return (
                        <React.Fragment key={author.id}>
                          {separator}
                          {author.slug ? (
                            <Link
                              className="underline-offset-4 hover:underline"
                              href={getDocumentPath('authors', author.slug)}
                              locale={locale}
                            >
                              {name}
                            </Link>
                          ) : (
                            name
                          )}
                        </React.Fragment>
                      )
                    })}
                  </p>
                </div>
              </div>
            )}
            {publishedAt && (
              <div className="flex flex-col gap-1">
                <p className="text-sm">{tAuthors('datePublished')}</p>

                <time dateTime={publishedAt}>{formatDateTime(publishedAt, locale)}</time>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="min-h-[80vh] select-none">
        {heroImage && typeof heroImage !== 'string' && (
          <Media fill priority imgClassName="-z-10 object-cover" resource={heroImage} />
        )}
        <div className="absolute pointer-events-none left-0 bottom-0 w-full h-1/2 bg-linear-to-t from-black to-transparent" />
      </div>
    </div>
  )
}
